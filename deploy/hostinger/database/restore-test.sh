#!/bin/bash
# Restore the latest backup into a disposable container. Never mounts live PGDATA.
# ./restore-test.sh    from this VPS
# ./restore-test.sh 2  from R2 alone, as after losing the VPS
set -euo pipefail
cd "$(dirname "$0")"
repo=${1:-1}
live=$(sed -n 's#^DATABASE_URL=.*/\([^/?]*\).*#\1#p' ../.env.app.local)
if [[ $repo == 1 ]]; then
  source=(--network none -v nies-data_backups:/var/lib/pgbackrest:ro)
else
  source=(--network nies_db_egress)
fi
docker run --rm -i "${source[@]}" --user postgres --tmpfs /restore:rw,mode=1777,size=2g \
  -v "$PWD/secrets/pgbackrest.conf:/keys/pgbackrest.conf:ro" -e REPO="$repo" -e LIVE="$live" \
  nies-postgres:18 bash -se <<'TEST'
umask 077
# Leave only the tested repository, so the other cannot help the restore.
other=$((3 - REPO))
sed "/^repo$other-/d; s/^repo$REPO-/repo1-/" /keys/pgbackrest.conf > /restore/pgbackrest.conf
export PGBACKREST_CONFIG=/restore/pgbackrest.conf
mkdir -m 700 /restore/data
pgbackrest --stanza=nies --pg1-path=/restore/data --type=immediate --target-action=promote restore
pg_ctl -D /restore/data -o "-c archive_mode=off -c listen_addresses='' -k /tmp" -w start
for i in {1..60}; do
  if [[ $(psql -XAt -h /tmp -d nies -c 'select pg_is_in_recovery()') == f ]]; then break; fi
  sleep 1
done
psql -XAt -h /tmp -d "$LIVE" -v ON_ERROR_STOP=1 -c "select 1/(not pg_is_in_recovery())::int" \
  -c "select 'restored', current_database(), (select count(*) from products), (select count(*) from orders), (select count(*) from users)" \
  -c "select 1/(count(*) > 0)::int from products"
pg_ctl -D /restore/data -m fast -w stop
echo "Restore test passed from repository $REPO"
TEST
