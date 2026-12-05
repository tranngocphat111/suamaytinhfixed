#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/suamaytinhfixed"
REPO_URL="https://github.com/tranngocphat111/suamaytinhfixed.git"
NGINX_SITE="/etc/nginx/sites-available/suamaytinhfixed"
DOMAIN_NAME="${1:-_}"

echo "============================================================"
echo "  FIXED - TU DONG CAI DAT VPS (TOI UU CHO GOI 1CPU / 1GB RAM)"
echo "============================================================"

if [ "$(id -u)" -ne 0 ]; then
  echo "Vui long chay bang quyen root (sudo bash setup-vps.sh)."
  exit 1
fi

echo ""
echo "[1/8] Kiem tra & tao 2GB Swap chong tran RAM khi build..."
if ! swapon --show | grep -q "/swapfile"; then
  if [ ! -f /swapfile ]; then
    fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
    chmod 600 /swapfile
    mkswap /swapfile
  fi
  swapon /swapfile
  if ! grep -q "/swapfile" /etc/fstab; then
    echo "/swapfile none swap sw 0 0" >> /etc/fstab
  fi
  sysctl vm.swappiness=20 >/dev/null
  if ! grep -q "vm.swappiness" /etc/sysctl.conf; then
    echo "vm.swappiness=20" >> /etc/sysctl.conf
  fi
  echo "-> Da tao 2GB Swap thanh cong."
else
  echo "-> Swap da ton tai, bo qua."
fi

echo ""
echo "[2/8] Cai dat goi he thong (Nginx, Git, Curl, Certbot, UFW)..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y curl git nginx certbot python3-certbot-nginx ufw ca-certificates gnupg

echo ""
echo "[3/8] Cai dat Node.js 22 LTS & PM2..."
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
echo "-> Node: $(node -v) | npm: $(npm -v)"
if ! command -v pm2 >/dev/null 2>&1; then
  npm install -g pm2
fi

echo ""
echo "[4/8] Tai ma nguon tu GitHub ve ${APP_DIR}..."
mkdir -p /var/www
if [ -d "${APP_DIR}/.git" ]; then
  cd "${APP_DIR}"
  git fetch origin main
  git reset --hard origin/main
else
  git clone "${REPO_URL}" "${APP_DIR}"
  cd "${APP_DIR}"
fi

echo ""
echo "[5/8] Kiem tra file cau hinh moi truong .env..."
if [ ! -f "${APP_DIR}/.env" ]; then
  cat <<'EOF' > "${APP_DIR}/.env"
DATABASE_URL=""
AUTH_SECRET=""
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="465"
SMTP_USER=""
SMTP_PASS=""
EOF
  chmod 600 "${APP_DIR}/.env"
  echo "============================================================"
  echo "  CHUA CO FILE .env!"
  echo "  File mau da duoc tao tai: ${APP_DIR}/.env"
  echo "  Hay dan noi dung .env cua ban vao file nay bang lenh:"
  echo "    nano ${APP_DIR}/.env"
  echo "  (Dan xong bam Ctrl+O -> Enter -> Ctrl+X)"
  echo "  Sau do chay lai lenh:"
  echo "    bash ${APP_DIR}/deploy/setup-vps.sh"
  echo "============================================================"
  exit 0
fi
chmod 600 "${APP_DIR}/.env"

echo ""
echo "[6/8] Cai thu vien & Build Next.js Standalone..."
cd "${APP_DIR}"
npm ci --no-audit --no-fund
NODE_OPTIONS="--max-old-space-size=1536" npm run build

echo ""
echo "[7/8] Khoi chay ung dung bang PM2 (tu bat lai khi VPS khoi dong lai)..."
pm2 delete suamaytinhfixed >/dev/null 2>&1 || true
pm2 start "${APP_DIR}/deploy/ecosystem.config.cjs"
pm2 save
pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || true

echo ""
echo "[8/8] Cau hinh Nginx Reverse Proxy & Tuong lua UFW..."
mkdir -p /var/www/fixed-uploads
chmod 755 /var/www/fixed-uploads
cat <<EOF > "${NGINX_SITE}"
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN_NAME};

    client_max_body_size 15M;

    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_comp_level 5;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript image/svg+xml;

    location ^~ /uploads/ {
        alias /var/www/fixed-uploads/;
        expires 365d;
        add_header Cache-Control "public, max-age=31536000, immutable";
        access_log off;
    }

    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location /images/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        add_header Cache-Control "public, max-age=2592000";
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 60s;
    }
}
EOF

ln -sf "${NGINX_SITE}" /etc/nginx/sites-enabled/suamaytinhfixed
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl enable nginx
systemctl restart nginx

ufw allow OpenSSH >/dev/null 2>&1 || true
ufw allow 'Nginx Full' >/dev/null 2>&1 || true
ufw --force enable >/dev/null 2>&1 || true

PUBLIC_IP="$(curl -4 -s ifconfig.me || hostname -I | awk '{print $1}')"

echo ""
echo "============================================================"
echo "  TRIỂN KHAI THÀNH CÔNG!"
echo "  Trang khach: http://${PUBLIC_IP}"
echo "  Trang Admin: http://${PUBLIC_IP}/admin/login"
echo ""
echo "  Xem thong so RAM/CPU/Toc do: bash ${APP_DIR}/deploy/check-health.sh"
echo "  Cap nhat code moi sau nay:   bash ${APP_DIR}/deploy/update.sh"
echo "  Gan ten mien + SSL HTTPS:    bash ${APP_DIR}/deploy/enable-ssl.sh tenmien.com"
echo "============================================================"
bash "${APP_DIR}/deploy/check-health.sh"
