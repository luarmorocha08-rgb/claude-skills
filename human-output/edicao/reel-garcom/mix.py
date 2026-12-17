"""Efeitos sonoros (sintetizados aqui, sem arquivos de terceiros) presos às palavras + a voz tratada.
Uso: python3 mix.py <voz.wav> <saida.wav>   (sons.json vem do monta_dados.py)"""
import json, sys, numpy as np, soundfile as sf
SR, FPS = 48000, 30
rng = np.random.default_rng(7)

def env(n, a=0.002, r=0.08):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / r)

def ruido_filtrado(n, f0, f1, q=0.35):
    """ruído passando por um passa-banda que varre de f0 a f1 (o "fuuu" do whoosh)"""
    x = rng.standard_normal(n); y = np.zeros(n); lp = bp = 0.0
    fs = np.geomspace(f0, f1, n)
    for i in range(n):
        f = 2 * np.sin(np.pi * fs[i] / SR)
        hp = x[i] - lp - q * bp; bp += f * hp; lp += f * bp; y[i] = bp
    return y / (np.abs(y).max() + 1e-9)

def tom(freq, dur, r, harm=(1, 0.3, 0.12)):
    n = int(dur * SR); t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * freq * (k + 1) * t) for k, a in enumerate(harm)) * env(n, 0.002, r)

def som(nome):
    if nome == "whoosh":
        n = int(0.32 * SR); return ruido_filtrado(n, 500, 3500) * np.hanning(n) * 0.35
    if nome == "whoosh_grande":
        n = int(0.55 * SR); return ruido_filtrado(n, 250, 4500, 0.25) * np.hanning(n) ** 0.8 * 0.45
    if nome == "pop":
        n = int(0.09 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * (900 - 5000 * t) * t) * env(n, 0.001, 0.02) * 0.5
    if nome == "pop_grave":
        n = int(0.16 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * (220 - 500 * t) * t) * env(n, 0.001, 0.05) * 0.7
    if nome == "tique":
        n = int(0.03 * SR); return rng.standard_normal(n) * env(n, 0.0005, 0.004) * 0.25 + tom(3200, 0.03, 0.006) * 0.2
    if nome == "tecla":
        n = int(0.05 * SR); return (rng.standard_normal(n) * env(n, 0.0005, 0.008) * 0.3 + tom(1800, 0.05, 0.01) * 0.15)
    if nome == "ding":
        return tom(1318.5, 0.9, 0.28) * 0.28 + tom(1975.5, 0.9, 0.2) * 0.12
    if nome == "ding_agudo":
        return tom(2093, 0.6, 0.16) * 0.25
    if nome == "carimbo":
        n = int(0.2 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * (120 - 200 * t) * t) * 0.8 + rng.standard_normal(n) * 0.25) * env(n, 0.001, 0.035) * 0.75
    if nome == "risco":
        n = int(0.22 * SR); return ruido_filtrado(n, 2500, 6000, 0.6) * env(n, 0.003, 0.08) * 0.3
    raise ValueError(nome)

voz, sr = sf.read(sys.argv[1]); assert sr == SR
out = np.zeros(len(voz) + SR)
fx = np.zeros_like(out)
cache = {}
for e in json.load(open("sons.json")):
    s = cache.setdefault(e["som"], som(e["som"]))
    i = int(e["f"] / FPS * SR)
    if i < 0: continue
    fx[i:i + len(s)] += s[: len(fx) - i]
# os efeitos ficam baixinhos sob a voz (ducking simples pela envoltória da voz)
v = np.zeros_like(out); v[: len(voz)] = voz
envv = np.convolve(np.abs(v), np.ones(2400) / 2400, mode="same")
duck = 1 - 0.45 * np.clip(envv / (envv.max() * 0.3), 0, 1)
out = v + fx * 0.55 * duck
out = out[: len(voz)]
out *= 0.97 / max(1e-9, np.abs(out).max()) if np.abs(out).max() > 0.97 else 1
sf.write(sys.argv[2], out, SR)
print("ok", len(out) / SR, "s")
