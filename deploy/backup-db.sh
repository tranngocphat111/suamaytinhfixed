#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/var/backups/suamaytinhfixed"
UPLOAD_DIR="/var/www/fixed-uploads"
DB_NAME="suamaytinhfixed"
mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

STAMP="$(date +%Y-%m-%d_%H-%M)"
DB_OUT="${BACKUP_DIR}/fixed_db_${STAMP}.sql.gz"

su - postgres -c "pg_dump --clean --if-exists ${DB_NAME}" | gzip > "${DB_OUT}"
chmod 600 "${DB_OUT}"

# Keep the 14 most recent DB backups
ls -1t "${BACKUP_DIR}"/fixed_db_*.sql.gz 2>/dev/null | tail -n +15 | xargs -r rm -f
echo "-> Da sao luu DB: ${DB_OUT} ($(du -h "${DB_OUT}" | cut -f1))"

# Also backup uploaded images folder if present
if [ -d "${UPLOAD_DIR}" ] && [ "$(ls -A "${UPLOAD_DIR}" 2>/dev/null)" ]; then
  IMG_OUT="${BACKUP_DIR}/fixed_uploads_${STAMP}.tar.gz"
  tar -czf "${IMG_OUT}" -C "${UPLOAD_DIR}" .
  chmod 600 "${IMG_OUT}"
  # Keep the 7 most recent media snapshots to save SSD space
  ls -1t "${BACKUP_DIR}"/fixed_uploads_*.tar.gz 2>/dev/null | tail -n +8 | xargs -r rm -f
  echo "-> Da sao luu Anh: ${IMG_OUT} ($(du -h "${IMG_OUT}" | cut -f1))"
fi
