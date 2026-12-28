#!/bin/bash
# Add the private R2 bucket as the second backup repository. Run once.
# Reads BUCKET, ACCOUNT_ID, ACCESS_KEY_ID and SECRET_ACCESS_KEY from ../.r2-backup.local.
set -euo pipefail
cd "$(dirname "$0")"
umask 077
docker run --rm -i --network none --user root --env-file ../.r2-backup.local \
  -v "$PWD/secrets:/keys" nies-postgres:18 bash -se <<'ADD'
umask 077
conf=/keys/pgbackrest.conf
if grep -q '^repo2-' "$conf"; then echo 'Repository 2 is already configured'; exit 0; fi
: "${BUCKET:?}" "${ACCOUNT_ID:?}" "${ACCESS_KEY_ID:?}" "${SECRET_ACCESS_KEY:?}"
pass=$(sed -n 's/^repo1-cipher-pass=//p' "$conf")
[[ -n $pass ]]
cp -p "$conf" "$conf.before-offsite"
{
  echo '[global]'
  cat <<CONF
repo2-type=s3
repo2-path=/nies
repo2-s3-bucket=$BUCKET
repo2-s3-endpoint=$ACCOUNT_ID.r2.cloudflarestorage.com
repo2-s3-region=auto
repo2-s3-uri-style=path
repo2-s3-key=$ACCESS_KEY_ID
repo2-s3-key-secret=$SECRET_ACCESS_KEY
repo2-bundle=y
repo2-retention-full=4
repo2-cipher-type=aes-256-cbc
repo2-cipher-pass=$pass
CONF
  sed '/^\[global\]$/d' "$conf"
} > /tmp/next.conf
# Overwrite in place: the running container has this exact file mounted.
cat /tmp/next.conf > "$conf"
echo 'Repository 2 configured'
ADD
docker compose exec -T -u postgres db pgbackrest --stanza=nies stanza-create </dev/null
./backup.sh full
