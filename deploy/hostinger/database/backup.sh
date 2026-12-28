#!/bin/bash
# Back up to every configured repository: 1 is this VPS, 2 is R2 (offsite.sh).
set -euo pipefail
cd "$(dirname "$0")"
umask 077
exec 9>.backup.lock
flock -n 9 || exit 1
db=(docker compose exec -T -u postgres db)
run=("${db[@]}" pgbackrest --stanza=nies)
repos=$("${db[@]}" sed -n 's/^repo\([0-9]\)-path=.*/\1/p' /etc/pgbackrest/pgbackrest.conf </dev/null)
[[ -n $repos ]]
# One repository failing must not stop the backup to the other.
failed=0
"${run[@]}" check </dev/null || failed=1
for repo in $repos; do
  "${run[@]}" --repo="$repo" --type="${1:-diff}" backup </dev/null || { echo "Backup to repository $repo failed" >&2; failed=1; }
done
"${run[@]}" info </dev/null
[[ $failed == 0 ]] || exit 1
date -u +%FT%TZ > .last-backup
