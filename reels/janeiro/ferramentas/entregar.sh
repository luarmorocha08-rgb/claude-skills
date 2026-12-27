#!/usr/bin/env bash
# bash ferramentas/entregar.sh nome-do-reel   -> entrega/nome-do-reel.mp4 (sem voz, sai mudo)
set -euo pipefail; N=${1:-reel}; D=$(python3 -c "import json;print(json.load(open('data.json'))['dur'])"); mkdir -p entrega
A=(); if [ -f audio/voz.mp3 ]; then python3 ferramentas/mix.py; A=(-i out/mix.wav -c:a aac -b:a 192k); else echo "sem audio/voz.mp3: video mudo"; fi
ffmpeg -v error -y -framerate 30 -i fr/%05d.jpg ${A[@]+"${A[@]}"} -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -preset faster -crf 20 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -t "$D" "entrega/$N.mp4"
ffprobe -v error -show_entries stream=codec_name,width,height,duration -of csv=p=0 "entrega/$N.mp4"
[ -f audio/voz.mp3 ] && ffmpeg -i "entrega/$N.mp4" -af loudnorm=print_format=summary -f null - 2>&1 | grep -E "Input (Integrated|True)" || true
