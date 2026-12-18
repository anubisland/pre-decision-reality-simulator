#!/usr/bin/env bash
# Build and deploy to https://decision.elwazir.org (self-hosted Caddy on the TrueNAS box).
set -euo pipefail
cd "$(dirname "$0")/.."

SLUG=decision
HOST=ssh.elwazir.org
DEST="/mnt/ZFS/elwazir-apps/www/${SLUG}"

npm ci
npm run build

OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT
# Copy build output without dotfiles or source maps.
rsync -a --exclude='.*' --exclude='*.map' dist/ "$OUT/"

if [[ ! -f "$OUT/index.html" ]]; then
  echo "error: index.html missing from build output; refusing to deploy" >&2
  exit 1
fi

# mktemp is 0700 and macOS rsync has no --chmod: make everything world-readable for Caddy.
chmod -R u=rwX,go=rX "$OUT"
# Refuse symlinks: they could point outside the staged tree once on the server.
links=$(find "$OUT" -type l)
[ -z "$links" ] || { echo "symlinks in staged output; refusing to deploy:" >&2; echo "$links" >&2; exit 1; }

ssh "$HOST" "mkdir -p '$DEST'"
rsync -az --safe-links --delete-excluded --delete -e ssh "$OUT/" "$HOST:$DEST/"
echo "Deployed to https://${SLUG}.elwazir.org/"
