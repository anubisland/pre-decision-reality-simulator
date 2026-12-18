#!/usr/bin/env bash
# Build and deploy to https://decision.elwazir.org (self-hosted Caddy on the TrueNAS box).
set -euo pipefail
cd "$(dirname "$0")/.."

SLUG=decision
HOST=admin@ssh.elwazir.org
DEST="/mnt/ZFS/elwazir-apps/www/${SLUG}"
SSH='ssh -o ProxyCommand="cloudflared access ssh --hostname %h"'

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

eval "$SSH" "$HOST" "mkdir -p '$DEST'"
rsync -az --delete -e "$SSH" "$OUT/" "$HOST:$DEST/"
echo "Deployed to https://${SLUG}.elwazir.org/"
