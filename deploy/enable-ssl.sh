#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Cach dung: bash /var/www/suamaytinhfixed/deploy/enable-ssl.sh tenmien.com [www.tenmien.com]"
  exit 1
fi

NGINX_SITE="/etc/nginx/sites-available/suamaytinhfixed"
DOMAINS="$*"
CERTBOT_ARGS=()
for d in "$@"; do
  CERTBOT_ARGS+=("-d" "$d")
done

echo "[1/3] Cap nhat server_name trong Nginx: ${DOMAINS}"
sed -i "s/server_name .*/server_name ${DOMAINS};/" "${NGINX_SITE}"
nginx -t
systemctl reload nginx

echo "[2/3] Cap chung chi SSL HTTPS mien phi tu Let's Encrypt..."
certbot --nginx "${CERTBOT_ARGS[@]}" --redirect --non-interactive --agree-tos --register-unsafely-without-email

echo "[3/3] Kiem tra tu dong gia han SSL..."
certbot renew --dry-run

echo ""
echo "============================================================"
echo "  DA BAT HTTPS THANH CONG CHO: ${DOMAINS}"
echo "============================================================"
