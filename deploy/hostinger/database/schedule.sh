#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
jobs=$(mktemp)
trap 'rm -f "$jobs"' EXIT
if ! crontab -l > "$jobs" 2> "$jobs.err"; then
  grep -q 'no crontab for' "$jobs.err" || { cat "$jobs.err" >&2; exit 1; }
fi
rm -f "$jobs.err"
if ! grep -q '# nies-pgbackrest' "$jobs"; then
  cat >> "$jobs" <<'JOBS'

17 1 * * 0 cd "$HOME/nies/database" && ./backup.sh full >full.log 2>&1 # nies-pgbackrest
17 1 * * 1-6 cd "$HOME/nies/database" && ./backup.sh diff >diff.log 2>&1 # nies-pgbackrest
JOBS
  crontab "$jobs"
fi
crontab -l | grep '# nies-pgbackrest'
