# Hostinger PostgreSQL

Run in ~/nies/database on the VPS. Copy the files here including .dockerignore,
excluding secrets and logs. Never replace an existing secrets directory.
Run ./setup.sh once, then ./schedule.sh. Only app and migrate join the private
network alongside db. No host port is published. Use the nies role for Payload.
Keep a protected copy of the secrets directory separately from the host,
especially the pgBackRest encryption key. Never put these files in Git.

Backups run at 01:17 server time, full on Sunday and differential otherwise.
The last three full sets and dependent backups are retained. PostgreSQL
archives WAL continuously, forcing a segment switch after five minutes of
activity. Check .last-backup, full.log, diff.log, disk space and
`docker compose exec -T -u postgres db pgbackrest --stanza=nies info`.
Run ./restore-test.sh to restore the latest backup in a private temporary
container. Increase its 2 GiB tmpfs cap if needed. Local backups share the
VPS failure domain. A separate private offsite repository is still required
for host loss. Do not use the public media bucket.

## Moving the existing site

1. Confirm the running image, mounts, release settings and any server-only
   customizations. Keep the same image and PAYLOAD_SECRET. Verify Neon with
   `python3 source.py check`. Check extensions, size and source version before
   import. Run ./rehearse.sh to exercise the installed images with synthetic data.
2. Test ./import.sh while the source is accessible. It streams a full direct
   export into a fresh import_TIMESTAMP database. A count mismatch during
   concurrent writes invalidates the trial for cutover. Never reuse a trial.
3. Before final export, pause writes including jobs and webhooks, retain a
   protected copy of .env.app.local and compose.yaml, and repeat ./import.sh.
   Check every public count, sequences, latest orders, totals, staff, product
   search and migration history. Test recovery. Leave Neon intact.
4. Keep traffic paused. Use the parent compose.yaml network settings for app
   and migrate. Change only DATABASE_URL in .env.app.local to
   postgres://nies:<app-password>@db:5432/<verified-import-name> using
   the mounted app-password locally without printing it. Recreate only app
   with the current image using docker compose --env-file .env.release.local
   up -d --no-deps --pull never app from ~/nies. Verify health, catalogue,
   admin form, cart and checkout without placing real orders. Resume traffic
   only after verification and reconcile queued payment notifications.
5. Before reopening writes, rollback can restore the saved environment and
   compose file and recreate the same app. After writes resume reconcile
   new orders and other changes before any switch back. Keep failed or old
   imports isolated pending review. Do not run down -v.
