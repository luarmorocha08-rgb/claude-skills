"""Substitui o alinhar.py da reel-blocos-papel (que não veio no zip).
Lê audio/<slug>/voz.wav + src/reels/<slug>/roteiro.json, acha o tempo de cada palavra com o
faster-whisper e grava src/reels/<slug>/dados.ts (BLOCOS, LINHAS, AMP, CENAS, FIM) e
audio/<slug>/tempos.json (o que o sons.py do kit lê).
    python3 alinhar.py <slug>
"""
import difflib, json, re, sys, unicodedata, wave
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel

FPS = 30
slug = sys.argv[1]
AQUI = Path(__file__).resolve().parent
REEL = AQUI / "src" / "reels" / slug
AUD = AQUI / "audio" / slug
rot = json.loads((REEL / "roteiro.json").read_text(encoding="utf-8-sig"))
chaves = {c.lower() for c in rot.get("chaves", [])}

def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]", "", s)

# palavras do roteiro (as que vão para a legenda), com o segmento
pal = []
for frase in rot["frases"]:
    for sid, txt in frase:
        for w in txt.split(" "):
            pal.append({"seg": sid, "w": w.replace('"', ''), "n": norm(w)})

m = WhisperModel("small", device="cpu", compute_type="int8")
import subprocess as _sp, numpy as _np
_raw = _sp.run(["ffmpeg","-loglevel","error","-i",str(AUD / "voz.wav"),"-ar","16000","-ac","1","-f","f32le","-"],capture_output=True,check=True).stdout
_a16 = _np.frombuffer(_raw, dtype=_np.float32)
segs, _ = m.transcribe(_a16, language="pt", word_timestamps=True, vad_filter=False)
ws = [(norm(x.word), x.start, x.end) for s in segs for x in s.words]
ws = [w for w in ws if w[0]]
print("whisper:", " ".join(w[0] for w in ws))

# casa as palavras do roteiro com as do Whisper; as que não casarem são interpoladas
sm = difflib.SequenceMatcher(a=[p["n"] for p in pal], b=[w[0] for w in ws], autojunk=False)
t0 = [None] * len(pal); t1 = [None] * len(pal)
for a, b, n in sm.get_matching_blocks():
    for k in range(n):
        t0[a + k], t1[a + k] = ws[b + k][1], ws[b + k][2]
for op, a1, a2, b1, b2 in sm.get_opcodes():
    if op == "replace" and b2 > b1:
        ini, fim = ws[b1][1], ws[b2 - 1][2]
        for k in range(a1, a2):
            t0[k] = ini + (fim - ini) * (k - a1) / (a2 - a1)
            t1[k] = ini + (fim - ini) * (k - a1 + 1) / (a2 - a1)
# o que sobrou: interpola entre vizinhos
for k in range(len(pal)):
    if t0[k] is None:
        prev = next((t1[j] for j in range(k - 1, -1, -1) if t1[j] is not None), 0.0)
        nxt = next((t0[j] for j in range(k + 1, len(pal)) if t0[j] is not None), prev + 0.3)
        t0[k] = prev; t1[k] = (prev + nxt) / 2
falhas = sum(1 for k in range(len(pal)) if pal[k]["n"] and sm.find_longest_match(k, k + 1, 0, len(ws)).size == 0)
print(f"{len(pal)} palavras no roteiro, {len(ws)} no áudio")

with wave.open(str(AUD / "voz.wav")) as wv:
    sr = wv.getframerate(); ch = wv.getnchannels()
    x = np.frombuffer(wv.readframes(wv.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    if ch > 1: x = x.reshape(-1, ch).mean(1)
dur = len(x) / sr
FIM = int(round(dur * FPS)) + rot.get("respiro", 30)
hop = sr // FPS
amp = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-12) if len(x[i * hop:(i + 1) * hop]) else 0.0 for i in range(FIM)])
amp = np.clip(amp / (np.percentile(amp, 95) + 1e-9), 0, 1)

fr = lambda s: int(round(s * FPS))
ordem = [sid for frase in rot["frases"] for sid, _ in frase]
ini = {}
for p, a in zip(pal, t0):
    ini.setdefault(p["seg"], fr(a))
ini[ordem[0]] = 0
BLOCOS = {}
for i, sid in enumerate(ordem):
    BLOCOS[sid] = [ini[sid], ini[ordem[i + 1]] if i + 1 < len(ordem) else FIM]
LINHAS = []
for sid in ordem:
    ps = [{"w": p["w"], "at": max(BLOCOS[sid][0], fr(a) - 2), "chave": norm(p["w"]) in {norm(c) for c in chaves}} for p, a in zip(pal, t0) if p["seg"] == sid]
    fim_fala = max(fr(b) for p, b in zip(pal, t1) if p["seg"] == sid) + 6
    LINHAS.append({"seg": sid, "at": ps[0]["at"], "end": min(BLOCOS[sid][1], fim_fala), "palavras": ps})
CENAS = rot["cenas"]
for c in CENAS:
    d = BLOCOS[c["segs"][-1]][1] - BLOCOS[c["segs"][0]][0]
    print(f'  cena {c["id"]}: {d / FPS:.2f} s  ({" / ".join(c["segs"])})')
print(f"total {FIM / FPS:.2f} s")

(REEL / "dados.ts").write_text(
    "// GERADO por alinhar.py. Não edite à mão.\n"
    f"export const FIM = {FIM};\n"
    f"export const BLOCOS: Record<string, [number, number]> = {json.dumps(BLOCOS)};\n"
    f"export const LINHAS: {{ seg: string; at: number; end: number; palavras: {{ w: string; at: number; chave: boolean }}[] }}[] = {json.dumps(LINHAS, ensure_ascii=False)};\n"
    f"export const AMP: number[] = {json.dumps([round(float(v), 3) for v in amp])};\n"
    f"export const CENAS = {json.dumps(CENAS, ensure_ascii=False)} as {{ id: string; segs: string[]; mundo: 'papel'; faixa: string }}[];\n",
    encoding="utf-8")
(AUD / "tempos.json").write_text(json.dumps({"cenas": CENAS, "blocos": BLOCOS, "linhas": LINHAS, "fim": FIM}, ensure_ascii=False), encoding="utf-8")
