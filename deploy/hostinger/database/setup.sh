#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
docker compose build db
if [[ ! -d secrets ]]; then
  if docker volume inspect nies-data_data >/dev/null 2>&1; then
    echo 'Existing cluster requires its original secrets.' >&2
    exit 1
  fi
  mkdir secrets
  openssl rand -hex 32 > secrets/admin-password
  openssl rand -hex 32 > secrets/app-password
  cat > secrets/pgbackrest.conf <<CONF
[global]
repo1-path=/var/lib/pgbackrest
repo1-retention-full=3
repo1-cipher-type=aes-256-cbc
repo1-cipher-pass=$(openssl rand -hex 32)
log-level-file=off
start-fast=y
[nies]
pg1-path=/var/lib/postgresql/18/docker
CONF
  # Only the postgres OS user inside the container can read the mounts.
  docker run --rm -v "$PWD/secrets:/keys" nies-postgres:18 chown -R postgres:postgres /keys
fi
docker compose up -d --wait --wait-timeout 120 db
run=(docker compose exec -T -u postgres db pgbackrest --stanza=nies)
"${run[@]}" stanza-create
"${run[@]}" check
"${run[@]}" --type=full backup
"${run[@]}" info
