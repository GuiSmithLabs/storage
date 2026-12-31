#!/bin/bash
# Restaura o backup mais recente em um local de teste e confere se todo arquivo registrado está no pacote.
# Não toca no banco nem na pasta uploads em uso.
set -euo pipefail
umask 077

cd "$(dirname "$0")/.."
set -a
source .env
set +a

BKP_DIR="${1:?Missing BKP_DIR as an argument}"
DB_FILE="$(ls -1 "$BKP_DIR"/storage-[0-9]*.sql 2>/dev/null | tail -1 || true)"
[[ -n "$DB_FILE" ]] || { echo "No database backup in $BKP_DIR" >&2; exit 1; }
STAMP="${DB_FILE##*/storage-}"
FILES_FILE="$BKP_DIR/storage-files-${STAMP%.sql}.tar"

CHECK_DB="storage_restore_check_$$"
CHECK_DIR="$(mktemp -d)"
in_db() { docker exec -i storage-db psql -v ON_ERROR_STOP=1 -qtA -U "$POSTGRES_USER" "$@"; }
cleanup() {
    in_db -d "$POSTGRES_DB" -c "DROP DATABASE IF EXISTS $CHECK_DB" >/dev/null
    rm -rf -- "$CHECK_DIR"
}
trap cleanup EXIT

in_db -d "$POSTGRES_DB" -c "CREATE DATABASE $CHECK_DB" >/dev/null
in_db -d "$CHECK_DB" < "$DB_FILE" >/dev/null
tar -xf "$FILES_FILE" -C "$CHECK_DIR"

# Em uma variável para uma falha da consulta interromper, em vez de parecer "nenhum arquivo"
rows="$(in_db -d "$CHECK_DB" -c "SELECT project_id || '/' || id, size FROM files")"
total=0
broken=0
while IFS='|' read -r path size; do
    [[ -n "$path" ]] || continue
    total=$((total + 1))
    if [[ "$(stat -c %s "$CHECK_DIR/uploads/$path" 2>/dev/null)" != "$size" ]]; then
        echo "Missing or incomplete: $path" >&2
        broken=$((broken + 1))
    fi
done <<<"$rows"

users="$(in_db -d "$CHECK_DB" -c "SELECT count(*) FROM users")"
echo "Restored $DB_FILE: $users users, $total files, $broken with problem"
(( broken == 0 ))
