#!/bin/bash
# Email ALERT_TO (../.backup-alert.local) unless tonight's backup reached every
# repository. backup.sh only updates .last-backup when all of them succeed, so
# this also catches a run that hung or never started. --test always sends.
set -euo pipefail
cd "$(dirname "$0")"
setting() { sed -n "s/^$2=//p" "$1" | tail -n 1; }
last=$(cat .last-backup 2>/dev/null || true)
age=$(( $(date +%s) - $(date -d "${last:-1970-01-01}" +%s) ))
subject='Database backup FAILED - toolshypermarket.com'
if [[ ${1:-} == --test ]]; then
  subject='[Test] Database backup alert - toolshypermarket.com'
elif (( age < 7200 )); then
  echo "Backup is current: $last"
  exit 0
fi
export TO FROM SUBJECT="$subject" LAST="${last:-never}"
TO=$(setting ../.backup-alert.local ALERT_TO)
FROM="Tools Hypermarket <$(setting ../.env.app.local EMAIL_FROM_ADDRESS)>"
key=$(setting ../.env.app.local RESEND_API_KEY)
[[ -n $TO && -n $key ]]
body=$(python3 - <<'PY'
import json, os
e = os.environ
test = e['SUBJECT'].startswith('[Test]')
text = ('This is a test. Backup alerts are working.\n\n' if test else
        "The nightly database backup did not reach both the VPS and R2. "
        "The website is not affected, but new data may not be backed up.\n\n")
text += f"Last complete backup: {e['LAST']} (UTC)\n"
text += "Logs on the VPS: ~/nies/database/diff.log (Mon-Sat) and full.log (Sunday)\n"
print(json.dumps({'from': e['FROM'], 'to': [e['TO']], 'subject': e['SUBJECT'], 'text': text}))
PY
)
# The key goes in through a file descriptor, so it never shows in the process list.
curl --silent --show-error --fail-with-body --max-time 30 --retry 3 --retry-all-errors \
  -H @<(printf 'Authorization: Bearer %s\n' "$key") -H 'Content-Type: application/json' \
  --data "$body" https://api.resend.com/emails
echo
