#!/usr/bin/env bash
# MIGRASI GAMBAR DARI IMGBB KE LOKAL — butuh persetujuan pemilik proyek dulu.
#
# Script ini mengunduh 8 gambar yang saat ini di-hotlink dari i.ibb.co ke
# public/images/, lalu mengonversinya ke WebP (butuh ImageMagick: `magick`).
# Setelah dijalankan dan file WebP terverifikasi, URL di src/ (blogPosts.ts,
# Home.tsx, TentangKami.tsx, Portfolio.tsx) diganti ke path lokal:
#
#   plts-1.webp … plts-6.webp   → gambar proyek/artikel (saat ini 1.png–6.png)
#   hero-solar.webp             → ilustrasi panel surya di Home
#   tentang-kami.webp           → foto tim di Tentang Kami
#
# Jalankan dari root repo:  bash scripts/download-images.sh
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p public/images/_tmp

curl -fsSL -o public/images/_tmp/plts-1.png "https://i.ibb.co/WNTx85HL/1.png"
curl -fsSL -o public/images/_tmp/plts-2.png "https://i.ibb.co/5XZQBMqK/2.png"
curl -fsSL -o public/images/_tmp/plts-3.png "https://i.ibb.co/35TkFT6W/3.png"
curl -fsSL -o public/images/_tmp/plts-4.png "https://i.ibb.co/8nMzMq51/4.png"
curl -fsSL -o public/images/_tmp/plts-5.png "https://i.ibb.co/k2yc3Q8b/5.png"
curl -fsSL -o public/images/_tmp/plts-6.png "https://i.ibb.co/21GtSJ3G/6.png"
curl -fsSL -o public/images/_tmp/hero-solar.jpg "https://i.ibb.co/V0Pfvh9T/pexels-cristian-rojas-8853506.jpg"
curl -fsSL -o public/images/_tmp/tentang-kami.jpg "https://i.ibb.co/HDwffdsK/514327577-24350377871213020-4679553387692281036-n.jpg"

for f in public/images/_tmp/*; do
  base="$(basename "$f")"
  out="public/images/${base%.*}.webp"
  magick "$f" -resize '1600x>' -quality 80 "$out"
  echo "OK  $f -> $out"
done
rm -rf public/images/_tmp
echo "Selesai. Periksa public/images/*.webp lalu ganti URL i.ibb.co di src/."
