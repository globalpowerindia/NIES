#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
# Disposable recovery environment. Never mount the live PGDATA.
docker run --rm -i --network none --user postgres --tmpfs /restore:rw,mode=1777,size=2g \
  -v nies-data_backups:/var/lib/pgbackrest:ro \
  -v "$PWD/secrets/pgbackrest.conf:/etc/pgbackrest/pgbackrest.conf:ro" \
  nies-postgres:18 bash -se <<'TEST'
mkdir -m 700 /restore/data
pgbackrest --stanza=nies --pg1-path=/restore/data --type=immediate --target-action=promote restore
pg_ctl -D /restore/data -o "-c archive_mode=off -c listen_addresses='' -k /tmp" -w start
for i in {1..60}; do
  if [[ $(psql -XAt -h /tmp -d nies -c 'select pg_is_in_recovery()') == f ]]; then break; fi
  sleep 1
done
psql -XAt -h /tmp -d nies -v ON_ERROR_STOP=1 -c "select 1/(not pg_is_in_recovery())::int, current_database(), pg_get_userbyid(datdba) from pg_database where datname='nies'"
pg_ctl -D /restore/data -m fast -w stop
TEST
