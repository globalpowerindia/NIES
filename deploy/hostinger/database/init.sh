#!/bin/bash
set -eu
# The application owns its database but cannot administer the cluster.
psql -v ON_ERROR_STOP=1 --username postgres --dbname postgres <<'SQL'
\set password `cat /run/secrets/app-password`
CREATE ROLE nies LOGIN PASSWORD :'password';
CREATE DATABASE nies OWNER nies;
REVOKE ALL ON DATABASE nies FROM PUBLIC;
SQL
