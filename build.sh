#!/usr/bin/env bash
# Prueba la lógica y empaqueta el plugin en dist/reporte-diario-<versión>.zip
set -euo pipefail
cd "$(dirname "$0")"
node tests/core.test.mjs
node tests/plugin.test.mjs
VERSION=$(node -p "require('./src/manifest.json').version")
mkdir -p dist
OUT="$PWD/dist/reporte-diario-$VERSION.zip"
rm -f "$OUT"
(cd src && zip -q -X "$OUT" manifest.json plugin.js index.html icon.svg)
echo "Plugin listo: $OUT"
