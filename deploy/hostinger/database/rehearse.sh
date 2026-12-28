#!/bin/bash
# Use only the current images and a scratch database. No live app secrets.
set -euo pipefail
cd "$(dirname "$0")"
app=$(docker inspect nies-app-1 --format '{{.Image}}')
migrator=$(sed -n 's/^MIGRATION_IMAGE=//p' ../.env.release.local)
id="trial_$(openssl rand -hex 6)"
db=(docker compose exec -T -u postgres db)
"${db[@]}" createdb -O nies "$id"
cleanup() {
  "${db[@]}" dropdb --force --if-exists "${id}_copy"
  docker rm -f "$id" >/dev/null 2>&1 || true
  "${db[@]}" dropdb --force "$id"
}
trap cleanup EXIT
export DATABASE_URL="postgresql://nies:$("${db[@]}" cat /run/secrets/app-password)@db:5432/$id"
export PAYLOAD_SECRET=$(openssl rand -hex 32)
args=(--network nies_db_private --memory 1g -e DATABASE_URL -e PAYLOAD_SECRET -e NEXT_PUBLIC_SITE_URL=http://localhost:3000)
docker run --rm "${args[@]}" "$migrator"
"${db[@]}" psql -X -v ON_ERROR_STOP=1 -U nies -d "$id" -c "INSERT INTO users(name,email,is_active) VALUES ('Trial','trial@example.invalid',false)"
"${db[@]}" createdb -O nies "${id}_copy"
"${db[@]}" pg_dump -U nies -Fc "$id" | "${db[@]}" pg_restore -U nies --single-transaction --no-owner --no-acl -d "${id}_copy"
export DATABASE_URL="${DATABASE_URL}_copy"
docker run -d --name "$id" "${args[@]}" "$app" >/dev/null
for i in {1..20}; do
  if docker exec "$id" node -e 'fetch("http://127.0.0.1:3000/api/health").then(r=>process.exit(r.ok?0:1))' 2>/dev/null; then
    echo "Health check passed"
    docker exec "$id" node -e 'fetch("http://127.0.0.1:3000/admin/login",{redirect:"manual"}).then(async r=>{const t=await r.text(); console.log("Admin",r.status,t.includes("password"),t.includes(":E{")); if(r.status!==200||t.includes(":E{")||!(t.includes("create-first-user")||t.includes("password")||r.headers.get("location")?.includes("create-first-user")))process.exit(1)})'
    exit 0
  fi
  sleep 2
done
exit 1
