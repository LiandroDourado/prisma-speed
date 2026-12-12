#!/usr/bin/env bash
# Monta o pacote do ZimaOS: dist/prisma-speed-zimaos.zip
# Uso: scripts/package-zimaos.sh   (precisa do Bun e do npm)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/dist"
PKG="$OUT/prisma-speed"

rm -rf "$OUT"
mkdir -p "$PKG/app" "$PKG/data"

cd "$ROOT"
bun install
bun run generate-migrations
bun run generate-integrations
(cd client && bun install && bun run build)

cp -r server package.json bun.lock "$PKG/app/"
cp -r client/build "$PKG/app/build"
rm -f "$PKG/app/server/clientEmbed.js"
(cd "$PKG/app" && bun install --production)

# Binário de imagem para ARM64 (o de x86_64 já vem na instalação)
RESVG_VERSION="$(node -p "require('$PKG/app/node_modules/@resvg/resvg-js/package.json').version")"
TMP="$(mktemp -d)"
(cd "$TMP" && npm pack "@resvg/resvg-js-linux-arm64-gnu@$RESVG_VERSION" >/dev/null)
mkdir -p "$PKG/app/node_modules/@resvg/resvg-js-linux-arm64-gnu"
tar xzf "$TMP"/*.tgz -C "$PKG/app/node_modules/@resvg/resvg-js-linux-arm64-gnu" --strip-components=1
rm -rf "$TMP"

cp zimaos/docker-compose.yml zimaos/LEIA-ME.txt LICENSE "$PKG/"
(cd "$OUT" && zip -qr prisma-speed-zimaos.zip prisma-speed)
echo "Pacote pronto: $OUT/prisma-speed-zimaos.zip"
