#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/suamaytinhfixed"
cd "${APP_DIR}"

echo "[1/4] Keo code moi nhat tu GitHub..."
git pull origin main

echo "[2/4] Cap nhat thu vien (neu co thay doi)..."
npm ci --no-audit --no-fund

echo "[3/4] Build lai ban production..."
NODE_OPTIONS="--max-old-space-size=1536" npm run build
if [ -f "${APP_DIR}/.env" ] && [ -d "${APP_DIR}/.next/standalone" ]; then
  cp -f "${APP_DIR}/.env" "${APP_DIR}/.next/standalone/.env"
  chmod 600 "${APP_DIR}/.next/standalone/.env"
fi

echo "[4/4] Khoi dong lai PM2..."
pm2 delete suamaytinhfixed >/dev/null 2>&1 || true
pm2 start "${APP_DIR}/deploy/ecosystem.config.cjs"
pm2 save

echo ""
echo "-> Cap nhat thanh cong!"
bash "${APP_DIR}/deploy/check-health.sh"
