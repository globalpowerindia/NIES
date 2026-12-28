"""Pass direct Neon connection settings to libpq inside a disposable client."""
import os
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

url = urlsplit(next(line.split('=', 1)[1] for line in Path('../.env.app.local').read_text().splitlines()
                    if line.startswith('DATABASE_URL=')))
if not url.hostname or not url.hostname.endswith('.neon.tech'):
    sys.exit('Expected a Neon source')
settings = dict(PGHOST=url.hostname.replace('-pooler.', '.'), PGPORT=str(url.port or 5432),
                PGUSER=unquote(url.username), PGPASSWORD=unquote(url.password),
                PGDATABASE=unquote(url.path[1:]), PGSSLMODE='verify-full', PGSSLROOTCERT='system',
                PGCONNECT_TIMEOUT='12')
cmd = ['docker', 'run', '--rm']
for key in settings:
    cmd.extend(['-e', key])
cmd.append('nies-postgres:18')
if sys.argv[1:] == ['check']:
    cmd.extend(['psql', '-XAt', '-c', 'show server_version'])
elif sys.argv[1:] == ['counts']:
    cmd.insert(3, '-i')
    cmd.extend(['psql', '-XAt', '-v', 'ON_ERROR_STOP=1'])
    with open('counts.sql') as sql:
        os.dup2(sql.fileno(), 0)
elif sys.argv[1:] == ['export']:
    if sys.stdout.isatty():
        sys.exit('Pipe the export into pg_restore')
    cmd.extend(['pg_dump', '--format=custom', '--no-acl', '--no-owner'])
else:
    sys.exit('Use check, counts or export')
os.execvpe('docker', cmd, {**os.environ, **settings})
