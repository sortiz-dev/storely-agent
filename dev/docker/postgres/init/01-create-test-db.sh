#!/bin/sh
# Se ejecuta solo la primera vez (volumen vacío).
set -eu

TEST_DB="${POSTGRES_TEST_DB:-storely_test}"

psql -v ON_ERROR_STOP=1 \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" \
  -c "ALTER DATABASE \"$POSTGRES_DB\" SET timezone TO '${TZ:-UTC}';" >/dev/null

if ! psql -tAc "SELECT 1 FROM pg_database WHERE datname = '$TEST_DB'" \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" | grep -q 1; then
  createdb --username "$POSTGRES_USER" "$TEST_DB"
fi
