#!/usr/bin/env bash
# Siapkan folder kerja episode dari engine/ + episodes/<slug>/story.js
# Dipakai lokal dan di GitHub Actions. Tanpa kredensial apa pun.
set -e
EP="${1:?slug episode, mis. ep01-dont-answer-the-well}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
P="$ROOT/build/$EP"
mkdir -p "$P/web/lib" "$P/work" "$P/stills" "$P/out" "$P/frames"
cp "$ROOT"/engine/*.js "$ROOT"/engine/index.html "$P/web/"
cp "$ROOT/episodes/$EP/story.js" "$P/web/story.js"
cp "$ROOT/tools/render.mjs" "$ROOT/tools/sheet.py" "$ROOT/tools/timing.py" "$P/"
cp "$ROOT/tools/finish.sh" "$P/" 2>/dev/null || true
# three.js r160 via npm pack
if [ ! -f "$P/web/lib/three.module.js" ]; then
  ( cd /tmp && rm -rf _three && mkdir _three && cd _three && npm pack three@0.160.0 >/dev/null 2>&1 && tar xzf three-0.160.0.tgz && cp package/build/three.module.js "$P/web/lib/" )
fi
# toon base dari mromidev/claude-animated-shorts (MIT)
if [ ! -f "$ROOT/vendor/toon.ts" ]; then
  mkdir -p "$ROOT/vendor"
  git clone -q --depth 1 https://github.com/mromidev/claude-animated-shorts /tmp/_cas
  cp /tmp/_cas/templates/bridge/toon.ts "$ROOT/vendor/toon.ts"
fi
node -e "const m=require('node:module'),fs=require('fs');fs.writeFileSync('$P/web/toonbase.js',m.stripTypeScriptTypes(fs.readFileSync('$ROOT/vendor/toon.ts','utf8'),{mode:'transform'}))"
cat "$P/web/toonbase.js" "$P/web/roman.js" > "$P/web/toon.js"
echo "ready: $P"
