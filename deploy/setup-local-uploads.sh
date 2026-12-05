#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/suamaytinhfixed"
UPLOAD_DIR="/var/www/fixed-uploads"
ENV_FILE="${APP_DIR}/.env"
NGINX_SITE="/etc/nginx/sites-available/suamaytinhfixed"

echo "============================================================"
echo "  FIXED - CHUYEN TOAN BO HINH ANH SANG LUU TRUC TIEP TREN VPS"
echo "============================================================"

if [ "$(id -u)" -ne 0 ]; then
  echo "Vui long chay bang quyen root."
  exit 1
fi

echo ""
echo "[1/6] Tao thu muc luu anh ben vung ${UPLOAD_DIR} (khong mat khi update code)..."
mkdir -p "${UPLOAD_DIR}"
chmod 755 "${UPLOAD_DIR}"

echo ""
echo "[2/6] Cap nhat .env sang che do luu anh noi bo (STORAGE_PROVIDER=local)..."
node -e '
const fs = require("fs");
const envPath = process.argv[1];
const uploadDir = process.argv[2];
const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
const map = new Map();
for (const raw of lines) {
  const t = raw.trim();
  if (!t || t.startsWith("#")) continue;
  const eq = t.indexOf("=");
  if (eq <= 0) continue;
  const k = t.slice(0, eq).trim();
  let v = t.slice(eq + 1).trim();
  if ((v.startsWith("\"") && v.endsWith("\"")) || (v.startsWith("'\''") && v.endsWith("'\''"))) {
    v = v.slice(1, -1);
  }
  if (v === "" && map.has(k)) continue;
  map.set(k, v);
}
map.set("STORAGE_PROVIDER", "local");
map.set("UPLOAD_DIR", uploadDir);
const out = [];
for (const [k, v] of map.entries()) {
  out.push(`${k}="${v.replace(/"/g, "\\\"")}"`);
}
fs.writeFileSync(envPath, out.join("\n") + "\n", { mode: 0o600 });
' "${ENV_FILE}" "${UPLOAD_DIR}"
chmod 600 "${ENV_FILE}"

echo ""
echo "[3/6] Tai toan bo anh tu Cloudinary ve ${UPLOAD_DIR} & cap nhat Database..."
cd "${APP_DIR}"
set -a
source "${ENV_FILE}"
set +a
node "${APP_DIR}/scripts/migrate-images-to-vps.mjs"

echo ""
echo "[4/6] Cau hinh Nginx phuc vu truc tiep /uploads/ tu o cung SSD (0% CPU Node)..."
if [ -f "${NGINX_SITE}" ] && ! grep -q "location \^~ /uploads/" "${NGINX_SITE}"; then
  node -e '
const fs = require("fs");
const confPath = process.argv[1];
const uploadDir = process.argv[2];
let conf = fs.readFileSync(confPath, "utf8");
const block = `    location ^~ /uploads/ {\n        alias ${uploadDir}/;\n        expires 365d;\n        add_header Cache-Control "public, max-age=31536000, immutable";\n        access_log off;\n    }\n\n`;
conf = conf.replace("    location /_next/static/ {", block + "    location /_next/static/ {");
fs.writeFileSync(confPath, conf, "utf8");
' "${NGINX_SITE}" "${UPLOAD_DIR}"
  nginx -t
  systemctl reload nginx
  echo "-> Da cau hinh Nginx /uploads/ thanh cong."
else
  echo "-> Nginx /uploads/ da duoc cau hinh truoc do."
fi

echo ""
echo "[5/6] Build lai ban moi (co nen WebP tren trinh duyet + luu VPS)..."
npm ci --no-audit --no-fund
NODE_OPTIONS="--max-old-space-size=1536" npm run build
cp -f "${ENV_FILE}" "${APP_DIR}/.next/standalone/.env"
chmod 600 "${APP_DIR}/.next/standalone/.env"

echo ""
echo "[6/6] Khoi dong lai PM2 & chay sao luu tron bo..."
pm2 delete suamaytinhfixed >/dev/null 2>&1 || true
pm2 start "${APP_DIR}/deploy/ecosystem.config.cjs"
pm2 save
sleep 2
bash "${APP_DIR}/deploy/backup-db.sh"

echo ""
echo "============================================================"
echo "  HOAN TAT 100% ALL-IN-ONE TREN VPS!"
echo "  - Thu muc anh: ${UPLOAD_DIR} ($(du -sh "${UPLOAD_DIR}" | cut -f1))"
echo "  - Khong con phu thuoc Neon hay Cloudinary!"
echo "============================================================"
bash "${APP_DIR}/deploy/check-health.sh"
