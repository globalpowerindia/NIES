#!/bin/bash
# Only ever restore into a newly created database. No live configuration changes.
set -euo pipefail
cd "$(dirname "$0")"
umask 077
python3 source.py check
db=(docker compose exec -T -u postgres db)
candidate="import_$(date -u +%Y%m%d_%H%M%S)"
echo "Creating $candidate"
"${db[@]}" createdb -O nies "$candidate"
python3 source.py export | "${db[@]}" pg_restore --no-owner --no-acl --single-transaction -U nies -d "$candidate"
python3 source.py counts > "$candidate.source.log"
"${db[@]}" psql -XAt -v ON_ERROR_STOP=1 -U nies -d "$candidate" < counts.sql > "$candidate.target.log"
diff -u "$candidate.source.log" "$candidate.target.log"
grep -Eq '^users[|][1-9]' "$candidate.target.log"
grep -Eq '^products[|][1-9]' "$candidate.target.log"
"${db[@]}" vacuumdb -U nies --analyze-only -d "$candidate"
./backup.sh full
echo "Verified public table counts in $candidate. Live application still unchanged."
