#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Cach dung: bash /var/www/suamaytinhfixed/deploy/restore-db.sh /duong/dan/fixed_db_xxxx.sql.gz [/duong/dan/fixed_uploads_xxxx.tar.gz]"
  exit 1
fi

BACKUP_FILE="$1"
UPLOADS_ARCHIVE="${2:-}"
DB_NAME="suamaytinhfixed"
DB_USER="fixed_app"
UPLOAD_DIR="/var/www/fixed-uploads"

if [ ! -f "${BACKUP_FILE}" ]; then
  echo "Khong tim thay file backup DB: ${BACKUP_FILE}"
  exit 1
fi

echo "-> Dang khoi phuc du lieu tu ${BACKUP_FILE} vao database ${DB_NAME}..."
gunzip -c "${BACKUP_FILE}" | su - postgres -c "psql -d ${DB_NAME} -v ON_ERROR_STOP=1" >/dev/null
su - postgres -c "psql -d ${DB_NAME} -c 'GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO ${DB_USER}; GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO ${DB_USER};'" >/dev/null

if [ -n "${UPLOADS_ARCHIVE}" ] && [ -f "${UPLOADS_ARCHIVE}" ]; then
  echo "-> Dang khoi phuc thu muc anh tu ${UPLOADS_ARCHIVE} vao ${UPLOAD_DIR}..."
  mkdir -p "${UPLOAD_DIR}"
  chmod 755 "${UPLOAD_DIR}"
  tar -xzf "${UPLOADS_ARCHIVE}" -C "${UPLOAD_DIR}"
fi

pm2 restart suamaytinhfixed >/dev/null 2>&1 || true
echo "✓ Khoi phuc du lieu thanh cong 100%!"
