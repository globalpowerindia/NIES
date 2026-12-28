#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
exec 9>.backup.lock
flock -n 9 || exit 1
run=(docker compose exec -T -u postgres db pgbackrest --stanza=nies)
"${run[@]}" check
"${run[@]}" --type="${1:-diff}" backup
"${run[@]}" info
date -u +%FT%TZ > .last-backup
