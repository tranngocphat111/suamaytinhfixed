#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/suamaytinhfixed"
ENV_FILE="${APP_DIR}/.env"
DB_NAME="suamaytinhfixed"
DB_USER="fixed_app"
BACKUP_DIR="/var/backups/suamaytinhfixed"

echo "============================================================"
echo "  FIXED - CAI POSTGRESQL NOI BO & CHUYEN DU LIEU TU NEON"
echo "============================================================"

if [ "$(id -u)" -ne 0 ]; then
  echo "Vui long chay bang quyen root."
  exit 1
fi

if [ ! -f "${ENV_FILE}" ]; then
  echo "Khong tim thay file ${ENV_FILE}. Hay tao .env truoc."
  exit 1
fi

# Extract current non-empty DATABASE_URL (Neon or local) before modifying .env
OLD_DB_URL="$(grep -E '^DATABASE_URL=' "${ENV_FILE}" | sed -E 's/^DATABASE_URL=//; s/^"//; s/"$//; s/^'\''//; s/'\''$//' | grep -v '^$' | tail -n 1 || true)"

echo ""
echo "[1/7] Cai dat PostgreSQL Server..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y postgresql postgresql-client openssl
systemctl enable postgresql
systemctl start postgresql

echo ""
echo "[2/7] Toi uu RAM PostgreSQL cho VPS 1GB (chi dung ~50-70MB RAM)..."
PG_VER="$(ls /etc/postgresql | sort -V | tail -n 1)"
PG_CONF_DIR="/etc/postgresql/${PG_VER}/main/conf.d"
mkdir -p "${PG_CONF_DIR}"
cat <<'EOF' > "${PG_CONF_DIR}/99-fixed-lowmem.conf"
# Tuned for 1GB RAM CloudFly VPS hosting Next.js + PostgreSQL
listen_addresses = 'localhost'
max_connections = 30
shared_buffers = 96MB
effective_cache_size = 256MB
maintenance_work_mem = 32MB
work_mem = 4MB
wal_buffers = 4MB
checkpoint_completion_target = 0.9
random_page_cost = 1.1
EOF
systemctl restart postgresql

echo ""
echo "[3/7] Tao database '${DB_NAME}' & tai khoan '${DB_USER}'..."
# Reuse password if already pointing to local fixed_app, else generate a strong random password
if echo "${OLD_DB_URL}" | grep -q "127.0.0.1:5432/${DB_NAME}"; then
  DB_PASS="$(echo "${OLD_DB_URL}" | sed -E "s|postgresql://${DB_USER}:([^@]+)@.*|\1|")"
  echo "-> Phat hien da dung DB noi bo, giu nguyen mat khau cu."
else
  DB_PASS="$(openssl rand -hex 18)"
fi

su - postgres -c "psql -v ON_ERROR_STOP=1" <<EOF
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = '${DB_USER}') THEN
    CREATE ROLE ${DB_USER} WITH LOGIN PASSWORD '${DB_PASS}';
  ELSE
    ALTER ROLE ${DB_USER} WITH PASSWORD '${DB_PASS}';
  END IF;
END
\$\$;
EOF

if ! su - postgres -c "psql -tAc \"SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'\"" | grep -q 1; then
  su - postgres -c "createdb -O ${DB_USER} ${DB_NAME}"
fi
su - postgres -c "psql -d ${DB_NAME} -c 'GRANT ALL PRIVILEGES ON SCHEMA public TO ${DB_USER};'" >/dev/null

LOCAL_DB_URL="postgresql://${DB_USER}:${DB_PASS}@127.0.0.1:5432/${DB_NAME}"

echo ""
echo "[4/7] Dong bo cau truc bang (Prisma schema) len PostgreSQL VPS..."
cd "${APP_DIR}"
DATABASE_URL="${LOCAL_DB_URL}" npx prisma db push --skip-generate

echo ""
echo "[5/7] Chuyen toan bo du lieu tu Neon sang PostgreSQL VPS..."
if [ -n "${OLD_DB_URL}" ] && ! echo "${OLD_DB_URL}" | grep -q "127.0.0.1:5432/${DB_NAME}"; then
  cp "${ENV_FILE}" "${APP_DIR}/.env.neon.bak"
  chmod 600 "${APP_DIR}/.env.neon.bak"
  SOURCE_DATABASE_URL="${OLD_DB_URL}" TARGET_DATABASE_URL="${LOCAL_DB_URL}" node "${APP_DIR}/scripts/migrate-neon-to-local.mjs"
else
  echo "-> Khong co nguon Neon khac, kiem tra du lieu hien co..."
  COUNT="$(DATABASE_URL="${LOCAL_DB_URL}" node -e 'const {PrismaClient}=require("@prisma/client");const p=new PrismaClient();p.adminUser.count().then(c=>{console.log(c);p.$disconnect()})')"
  if [ "${COUNT}" = "0" ]; then
    echo "-> DB dang trong, chay seed du lieu khoi tao..."
    DATABASE_URL="${LOCAL_DB_URL}" npm run db:seed
  else
    echo "-> DB noi bo da co du lieu (${COUNT} tai khoan), giu nguyen."
  fi
fi

echo ""
echo "[6/7] Cap nhat DATABASE_URL trong ${ENV_FILE} & cai lich backup hang ngay..."
node -e '
const fs = require("fs");
const envPath = process.argv[1];
const newUrl = process.argv[2];
const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
const seen = new Map();
const cleaned = [];
for (const raw of lines) {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("#")) {
    cleaned.push(raw);
    continue;
  }
  const eq = trimmed.indexOf("=");
  if (eq <= 0) {
    cleaned.push(raw);
    continue;
  }
  const key = trimmed.slice(0, eq).trim();
  let val = trimmed.slice(eq + 1).trim();
  if ((val.startsWith("\"") && val.endsWith("\"")) || (val.startsWith("'\''") && val.endsWith("'\''"))) {
    val = val.slice(1, -1);
  }
  if (key === "DATABASE_URL") continue;
  if (val === "" && seen.has(key)) continue;
  seen.set(key, val);
}
const out = [`DATABASE_URL="${newUrl}"`];
for (const [k, v] of seen.entries()) {
  out.push(`${k}="${v.replace(/"/g, "\\\"")}"`);
}
fs.writeFileSync(envPath, out.join("\n") + "\n", { mode: 0o600 });
' "${ENV_FILE}" "${LOCAL_DB_URL}"
chmod 600 "${ENV_FILE}"
if [ -d "${APP_DIR}/.next/standalone" ]; then
  cp -f "${ENV_FILE}" "${APP_DIR}/.next/standalone/.env"
  chmod 600 "${APP_DIR}/.next/standalone/.env"
fi

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"
cat <<EOF > /etc/cron.d/fixed-db-backup
# Sao luu PostgreSQL tu dong luc 03:00 sang moi ngay (giu 14 ngay gan nhat)
0 3 * * * root bash ${APP_DIR}/deploy/backup-db.sh >/var/log/fixed-db-backup.log 2>&1
EOF
chmod 644 /etc/cron.d/fixed-db-backup

echo ""
echo "[7/7] Khoi dong lai PM2 voi PostgreSQL noi bo & kiem tra suc khoe..."
pm2 delete suamaytinhfixed >/dev/null 2>&1 || true
pm2 start "${APP_DIR}/deploy/ecosystem.config.cjs"
pm2 save
sleep 2

# Tao ban backup dau tien luon
bash "${APP_DIR}/deploy/backup-db.sh"

echo ""
echo "============================================================"
echo "  CHUYEN DU LIEU SANG VPS THANH CONG 100%!"
echo "  - Database chay noi bo 24/24 (khong bao gio bi khoa cuoi thang)"
echo "  - Backup tu dong 03:00 sang moi ngay tai: ${BACKUP_DIR}"
echo "  - File .env cu cua Neon duoc luu du phong tai: ${APP_DIR}/.env.neon.bak"
echo "============================================================"
bash "${APP_DIR}/deploy/check-health.sh"
