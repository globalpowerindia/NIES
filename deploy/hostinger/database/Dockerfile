FROM postgres:18-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends pgbackrest ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && install -d -o postgres -g postgres -m 700 /var/lib/pgbackrest
COPY init.sh /docker-entrypoint-initdb.d/10-nies.sh
RUN chmod 755 /docker-entrypoint-initdb.d/10-nies.sh
