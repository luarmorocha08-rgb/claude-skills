#!/usr/bin/env bash
# bash <skill>/scripts/novo-reel.sh reels/meu-reel
set -euo pipefail; S=$(cd "$(dirname "$0")/.." && pwd); D=${1:?diga a pasta do reel}
[ -e "$D" ] && { echo "$D ja existe"; exit 1; }
mkdir -p "$D"; cp -r "$S/modelo/." "$D/"; mkdir -p "$D"/{audio,out,entrega}; printf 'node_modules/\nfr/\nout/\naudio/\nentrega/\ndata.json\n' > "$D/.gitignore"
cd "$D"; npm install --silent --no-audit --no-fund
for c in ffmpeg ffprobe python3; do command -v $c >/dev/null || echo "falta: $c"; done
python3 -c "import numpy,scipy" 2>/dev/null || python3 -m pip install -q numpy scipy
echo "pronto: $D"
