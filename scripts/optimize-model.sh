#!/usr/bin/env bash
# Builds the web-ready hero model from the original download.
# Usage: npm run model [-- path/to/source.glb]
set -euo pipefail
SRC="${1:-models-src/ferrari_j50.glb}"
OUT="public/models/car.glb"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

node scripts/strip-model.mjs "$SRC" "$TMP/stripped.glb"
npx gltf-transform optimize "$TMP/stripped.glb" "$OUT" \
  --compress meshopt \
  --palette false \
  --simplify-ratio 0.18 --simplify-error 0.0008 \
  --texture-compress webp --texture-size 1024
ls -lh "$OUT"
