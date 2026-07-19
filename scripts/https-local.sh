#!/usr/bin/env bash
set -euo pipefail
SITE_NAME="pelunasan-vendor"
command -v herd >/dev/null 2>&1 || { echo "Laravel Herd belum terpasang."; exit 1; }
herd link "$SITE_NAME"
herd secure "$SITE_NAME"
echo "HTTPS lokal aktif: https://$SITE_NAME.test"
