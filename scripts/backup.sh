#!/bin/bash
set -euo pipefail
umask 077

cd "$(dirname "$0")/.."
set -a
source .env
set +a

BKP_DIR="${1:?Missing BKP_DIR as an argument}"
STAMP="$(date +%Y%m%d-%H%M%S)"
DB_FILE="$BKP_DIR/storage-$STAMP.sql"
FILES_FILE="$BKP_DIR/storage-files-$STAMP.tar"

mkdir -p "$BKP_DIR"
trap 'rm -f "$DB_FILE.tmp" "$FILES_FILE.tmp"' ERR
# Banco antes dos arquivos: o que for enviado no meio sobra no disco, nunca falta
docker exec storage-db pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" > "$DB_FILE.tmp"
tar -cf "$FILES_FILE.tmp" --exclude='uploads/tmp' uploads
mv "$DB_FILE.tmp" "$DB_FILE"
mv "$FILES_FILE.tmp" "$FILES_FILE"
echo "Backup saved to $DB_FILE and $FILES_FILE"
