"""Substitui o audio.py da reel-blocos-papel: voz + efeitos (cenas/eventos_<ID>.json, do sons.py do kit)
+ trilha leve com ducking sob a voz. Os sons do kit (whoosh, pop, tique, tecla, risco, carimbo, ding...)
são sintetizados aqui, já que os arquivos não vieram no zip.
    python3 audio.py <slug>   ->  audio/<slug>/mix.wav
"""
import json, sys, wave
from pathlib import Path
import numpy as np

SR, FPS = 44100, 30
slug = sys.argv[1]
AQUI = Path(__file__).resolve().parent
REEL = AQUI / "src" / "reels" / slug
AUD = AQUI / "audio" / slug
tempos = json.loads((AUD / "tempos.json").read_text(encoding="utf-8"))
rng = np.random.default_rng(5)

def ler(p):
    with wave.open(str(p)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        if w.getnchannels() > 1: x = x.reshape(-1, w.getnchannels()).mean(1)
        assert w.getframerate() == SR
    return x

voz = ler(AUD / "voz.wav")
N = int(tempos["fim"] / FPS * SR)
voz = np.pad(voz, (0, max(0, N - len(voz))))[:N]
t = np.arange(N) / SR

def env(n, a, r):
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / r)
def tom(f, d, r, harm=(1, .3)):
    n = int(d * SR); x = np.arange(n) / SR
    return sum(h * np.sin(2 * np.pi * f * (k + 1) * x) for k, h in enumerate(harm)) * env(n, .003, r)
def chirp(f0, f1, d):
    n = int(d * SR); x = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * x / d) / SR)
def ruido(d, a, r, lp=1):
    n = int(d * SR); s = rng.standard_normal(n)
    for _ in range(lp): s = np.convolve(s, np.ones(8) / 8, "same")
    return s * env(n, a, r)

SONS = {
    "whoosh": ruido(.32, .12, .08, 3) * 1.6,
    "whoosh_grande": ruido(.6, .25, .15, 4) * 2.0,
    "pop": chirp(500, 1100, .09) * env(int(.09 * SR), .002, .03),
    "pop_grave": chirp(260, 120, .16) * env(int(.16 * SR), .002, .05),
    "tique": ruido(.03, .001, .005) * 1.2,
    "tecla": ruido(.04, .001, .008) * 1.4 + tom(1800, .04, .006) * .2,
    "risco": ruido(.35, .02, .12) * (0.6 + .4 * np.sin(2 * np.pi * 35 * np.arange(int(.35 * SR)) / SR)),
    "carimbo": chirp(150, 60, .25) * env(int(.25 * SR), .001, .07) + ruido(.25, .001, .03) * .5,
    "ding": tom(1046.5, .8, .3, (1, .4, .1)),
    "ding_agudo": tom(1568, .8, .25, (1, .3)),
}
fx = np.zeros(N)
total = 0
for c in tempos["cenas"]:
    ini = tempos["blocos"][c["segs"][0]][0]
    arq = REEL / "cenas" / f"eventos_{c['id']}.json"
    if not arq.exists(): continue
    for e in json.loads(arq.read_text(encoding="utf-8")):
        i = int((ini + e["f"]) / FPS * SR); s = SONS[e["som"]]
        s = s[: max(0, N - i)]; fx[i:i + len(s)] += s * .35; total += 1

# trilha: pulso suave + acorde, mais escura no ato 1 e mais aberta depois do "Agora olha"
virada = tempos["blocos"]["d1"][0] / FPS
def acorde(fs, g):
    return sum(np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 2.002 * t) for f in fs) * g / len(fs)
k = np.clip((t - virada) / .6, 0, 1)
trilha = acorde([110, 130.81, 164.81], .5) * (1 - k) + acorde([130.81, 164.81, 196, 246.94], .5) * k
batida = np.zeros(N)
for b in np.arange(0, N / SR, 60 / 112):
    i = int(b * SR); n = int(.22 * SR); x = np.arange(n) / SR
    s = np.sin(2 * np.pi * np.cumsum(55 + 70 * np.exp(-x * 25)) / SR) * np.exp(-x * 13)
    batida[i:i + n] += s[: max(0, N - i)]
trilha = trilha * .5 + batida * .8
# ducking: abaixa a trilha onde a voz está
envv = np.convolve(np.abs(voz), np.ones(2205) / 2205, "same")
duck = 1 - .7 * np.clip(envv / (np.percentile(envv, 90) + 1e-9), 0, 1)
duck = np.convolve(duck, np.ones(4410) / 4410, "same")
trilha *= duck * .16
trilha *= np.clip(t / .5, 0, 1) * np.clip((N / SR - t) / 1.0, 0, 1)

mix = voz * 1.0 + fx + trilha
mix /= max(1e-9, np.abs(mix).max()) / .9
pcm = (np.stack([mix, mix], 1) * 32767).astype(np.int16)
with wave.open(str(AUD / "mix.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f"mix.wav: {N / SR:.2f} s, {total} efeitos")
