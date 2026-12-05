#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Cach dung: bash /var/www/suamaytinhfixed/deploy/restore-db.sh /duong/dan/fixed_xxxx.sql.gz"
  exit 1
fi

BACKUP_FILE="$1"
DB_NAME="suamaytinhfixed"
DB_USER="fixed_app"

if [ ! -f "${BACKUP_FILE}" ]; then
  echo "Khong tim thay file backup: ${BACKUP_FILE}"
  exit 1
fi

echo "-> Dang khoi phuc du lieu tu ${BACKUP_FILE} vao database ${DB_NAME}..."
gunzip -c "${BACKUP_FILE}" | su - postgres -c "psql -d ${DB_NAME} -v ON_ERROR_STOP=1" >/dev/null
su - postgres -c "psql -d ${DB_NAME} -c 'GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO ${DB_USER}; GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO ${DB_USER};'" >/dev/null
pm2 restart suamaytinhfixed >/dev/null 2>&1 || true

echo "✓ Khoi phuc du lieu thanh cong!"
