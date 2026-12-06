"""Efeitos presos aos cortes (sintetizados): whoosh na troca de fala, pop no "Seguindo", ding no "3D". Gera audio_final.wav."""
import json, os, subprocess, wave
import numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
rng = np.random.default_rng(7)
def whoosh(d=0.38):
    n = int(SR * d); x = rng.standard_normal(n)
    # ruído com filtro passa-baixa que abre e fecha (o "vento" passando)
    env = np.sin(np.linspace(0, np.pi, n)) ** 2
    y = np.zeros(n); a = 0.0
    for i in range(n):
        k = 0.02 + 0.25 * env[i]; a += k * (x[i] - a); y[i] = a
    return 0.5 * y * env / (np.abs(y).max() + 1e-9)
def pop(d=0.09):
    t = np.arange(int(SR * d)) / SR; f = 900 * np.exp(-t * 30) + 250
    return 0.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 45)
def ding(d=0.9):
    t = np.arange(int(SR * d)) / SR
    return 0.35 * (np.sin(2 * np.pi * 1318 * t) + 0.5 * np.sin(2 * np.pi * 1976 * t)) * np.exp(-t * 5)
c = json.load(open('cortes.json'))
total = json.load(open('plano.json'))['total']
fx = np.zeros(int(SR * (total + 1)))
def por(som, t, g=1.0):
    i = int(t * SR); fx[i:i + len(som)] += g * som[: len(fx) - i]
inicios = sorted({min(x['ini'] for x in c['cortes'] if x['fala'] == k) for k in range(11)})
for t in inicios[1:]: por(whoosh(), max(0, t - 0.18), 0.22)
por(pop(), c['cta'] + 0.9, 0.5)
por(ding(), c['cta'] + 1.65, 0.35)
fx = np.clip(fx, -1, 1)
with wave.open('sons.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((fx * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'voz.wav', '-i', 'sons.wav', '-filter_complex', '[0:a]aresample=48000[v];[1:a]volume=0.8[s];[v][s]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]', '-map', '[a]', 'audio_final.wav'], check=True)
print('ok', len(inicios) - 1, 'whooshes')
