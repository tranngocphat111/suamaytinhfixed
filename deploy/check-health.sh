#!/usr/bin/env bash
set -euo pipefail

echo "================ THONG SO VPS THUC TE ================"
echo "--- RAM & SWAP ---"
free -h
echo ""
echo "--- O CUNG ---"
df -h / | awk 'NR==1 || NR==2'
echo ""
echo "--- CPU LOAD ---"
uptime
echo ""
echo "--- TRANG THAI UNG DUNG (PM2) ---"
pm2 list
echo ""
echo "--- DO TOC DO PHAN HOI CAC TRANG (GIAY) ---"
for path in "/" "/dich-vu" "/bao-gia" "/san-pham" "/blog" "/lien-he" "/admin/login"; do
  result=$(curl -s -o /dev/null -w "HTTP %{http_code} | TTFB: %{time_starttransfer}s | Tong: %{time_total}s" "http://127.0.0.1:3000${path}" || echo "LOI KET NOI")
  printf "  %-14s -> %s\n" "${path}" "${result}"
done
echo "======================================================"
