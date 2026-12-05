#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/var/backups/suamaytinhfixed"
DB_NAME="suamaytinhfixed"
mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

STAMP="$(date +%Y-%m-%d_%H-%M)"
OUT_FILE="${BACKUP_DIR}/fixed_${STAMP}.sql.gz"

su - postgres -c "pg_dump --clean --if-exists ${DB_NAME}" | gzip > "${OUT_FILE}"
chmod 600 "${OUT_FILE}"

# Keep only the 14 most recent backups
ls -1t "${BACKUP_DIR}"/fixed_*.sql.gz 2>/dev/null | tail -n +15 | xargs -r rm -f

echo "-> Da sao luu DB tai: ${OUT_FILE} ($(du -h "${OUT_FILE}" | cut -f1))"
