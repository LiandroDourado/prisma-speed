#!/usr/bin/env bash
# Monta o pacote enxuto do ZimaOS: dist/Prisma Speed <versão>.zip
# O servidor vira um único arquivo (app/server.js) com só o código que ele usa;
# fica de fora apenas o conversor de imagens, que tem partes nativas.
# Uso: scripts/package-zimaos.sh   (precisa do Bun e do npm)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/dist"
PKG="$OUT/prisma-speed"
VERSION="$(node -p "require('$ROOT/package.json').version")"
ZIP="Prisma Speed $VERSION.zip"

rm -rf "$OUT"
mkdir -p "$PKG/app" "$PKG/data"

cd "$ROOT"
bun install
bun run generate-migrations
bun run generate-integrations
(cd client && bun install && bun run build)

# Servidor em um único arquivo
rm -f server/clientEmbed.js
bun build server/index.js --target=bun --minify --outfile "$PKG/app/server.js" \
    --external pg-hstore --external pg --external @resvg/resvg-js

cp -r client/build "$PKG/app/build"

# Conversor de imagens (imagem de compartilhamento): x86_64 e ARM64
RESVG_VERSION="$(node -p "require('$ROOT/node_modules/@resvg/resvg-js/package.json').version")"
mkdir -p "$PKG/app/node_modules/@resvg"
for name in resvg-js resvg-js-linux-x64-gnu resvg-js-linux-arm64-gnu; do
    TMP="$(mktemp -d)"
    (cd "$TMP" && npm pack "@resvg/$name@$RESVG_VERSION" >/dev/null)
    mkdir -p "$PKG/app/node_modules/@resvg/$name"
    tar xzf "$TMP"/*.tgz -C "$PKG/app/node_modules/@resvg/$name" --strip-components=1
    rm -rf "$TMP"
done

cp zimaos/docker-compose.yml zimaos/LEIA-ME.txt LICENSE CHANGELOG.md "$PKG/"
(cd "$OUT" && zip -qr "$ZIP" prisma-speed)
echo "Pacote pronto: $OUT/$ZIP"
