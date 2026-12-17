# Fonte do vídeo 3D

Cena em Three.js renderizada quadro a quadro no Chromium (Playwright) e codificada com ffmpeg.

```bash
npm i three@0.170.0                      # nesta pasta
python3 -m http.server 8765 --bind 127.0.0.1 &
node render.mjs stills 2,11,19,30,43      # prévias em stills/
node render.mjs full                      # gera video_noaudio.mp4 + events.json
python3 audio.py                          # trilha sintetizada -> soundtrack.wav
ffmpeg -i video_noaudio.mp4 -i soundtrack.wav -c:v copy -c:a aac -shortest reel.mp4
```

Textos, falas do chat e tempos ficam em `scene.js` (CAPTIONS, MSGS, SHOTS).
