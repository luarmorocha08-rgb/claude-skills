r"""A VOZ DO KAIO, clonada pela VoxCPM2 local, para o reel que ele não pode narrar (aprovada em 25/11/2026 no reel
TESTE: "reels tá ótimo e a voz também").

A referência é a narração que ele mesmo gravou: assets/voz/ref_kaio.wav (14,7 s do reel PROMO, 16/11/2026) com a
transcrição EXATA, por extenso, em assets/voz/ref_kaio.txt. A VoxCPM2 roda em modo continuação: segue o timbre,
o ritmo e o jeito dele. Cada frase do roteiro.json sai num arquivo; o Whisper confere se ela disse o texto.

De dentro de reel-v5:
    python voz_kaio.py <slug> falas                 1 tomada de cada frase (semente 11) e já escolhe
    python voz_kaio.py <slug> uma 2,5 [semente]     mais 1 tomada dessas frases (ex.: 37, depois 51)
    python voz_kaio.py <slug> escolher              ouve todas as tomadas e fica a mais fiel ao texto
    python voz_kaio.py <slug> juntar [ritmo]        audio/<slug>/voz.wav, voz_16k.wav e falas.json (o que o alinhar.py espera)
    python voz_kaio.py <slug> ref <wav> <ini> <fim> "<texto exato>"   troca a referência por outro trecho gravado por ele

Pronúncia: as trocas comuns estão em FALADO; as do reel vão em src/reels/<slug>/falado.json ([["regex", "troca"], ...]).
A legenda continua com o texto do roteiro.json: só o que a voz LÊ muda.
Tempo: ~1,5 min por tomada com a GPU livre; passa de 3 min se o Remotion estiver usando a GPU ao mesmo tempo.
"""
import difflib
import json
import os
import re
import subprocess
import sys
import unicodedata
import wave
from pathlib import Path

import numpy as np

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
SKILL = Path(__file__).resolve().parents[1]
REEL = Path.cwd()
if not (REEL / "src" / "reels").exists():
    sys.exit("rode de dentro de reel-v5")
SLUG = sys.argv[1]
ETAPA = sys.argv[2]
AQUI = REEL / "src" / "reels" / SLUG
AUD = REEL / "audio" / SLUG
VOX = AUD / "vox"
VOX.mkdir(parents=True, exist_ok=True)
FF = str(REEL.parent / "tools" / "node_modules" / "ffmpeg-static" / "ffmpeg.exe")
VPY = Path(os.environ["APPDATA"]) / "OmniVoice" / "engines" / "voxcpm2" / "voxcpm2" / ".venv" / "Scripts" / "python.exe"
CARREGADOR = REEL.parents[1] / "CANAL DARK" / "onibus-parte1" / "_ferramentas" / "voxcpm_local.py"
REF = SKILL / "assets" / "voz" / "ref_kaio.wav"
REF_TEXTO = (SKILL / "assets" / "voz" / "ref_kaio.txt").read_text(encoding="utf-8").strip()

rot = json.loads((AQUI / "roteiro.json").read_text(encoding="utf-8-sig"))
FRASES = [" ".join(t for _, t in f) for f in rot["frases"]]

# como a voz deve ler (medido com o Whisper nos reels CORTE, CONSOLE, PRODUTO, ACHA e TESTE)
FALADO = [
    (r"\bClaude\b", "Clóud"),
    (r"\bskills?\b", "squíl"),
    (r"\bchecklist\b", "chéclist"),
    (r"\bprompts?\b", "prômpit"),
    (r"\bGTA 6\b", "gê tê á seis"),
    # "Comenta PALAVRA que" engole a palavra ("Comenta TESTE" saiu "até a"): pausa antes e depois
    (r"Comenta ([A-ZÇÃÕÁÉÍÓÚÂÊ]{2,})\b", lambda m: f"Comenta... {m.group(1).lower()}!"),
]
extra = AQUI / "falado.json"
if extra.exists():
    FALADO = [(a, b) for a, b in json.loads(extra.read_text(encoding="utf-8-sig"))] + FALADO


def falado(t):
    for a, b in FALADO:
        t = re.sub(a, b, t)
    # frase que começa em minúscula sai com um "ponto" antes: começa em maiúscula
    return t[0].upper() + t[1:]


# o Whisper escreve por extenso o que a voz fala contraído: compara as duas formas como iguais
IGUAIS = {"pra": "para", "pro": "para", "tava": "estava", "ta": "esta", "to": "estou", "check": "checklist"}


def normal(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    ws = [IGUAIS.get(w, w) for w in re.sub(r"[^a-z0-9 ]", " ", t).split()]
    return [w for i, w in enumerate(ws) if not (w == "list" and i and ws[i - 1] == "checklist")]


def gerar(pedidos, nome):
    arq = VOX / f"pedidos_{nome}.json"
    arq.write_text(json.dumps(pedidos, ensure_ascii=False, indent=1), encoding="utf-8")
    env = dict(os.environ, TQDM_DISABLE="1", PYTHONIOENCODING="utf-8")
    subprocess.run([str(VPY), "-I", str(CARREGADOR), str(arq)], check=True, env=env)


def pedido(k, s):
    return {"texto": falado(FRASES[k]), "saida": str(VOX / f"f{k}_{s}.wav"), "referencia": str(REF),
            "referencia_texto": REF_TEXTO, "continuar": True, "semente": s, "cfg": 2.0, "passos": 12}


def ler(arq):
    with wave.open(str(arq)) as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return x, sr


_w = None


def ouvir(arq):
    global _w
    if _w is None:
        from faster_whisper import WhisperModel
        _w = WhisperModel("small", device="cpu", compute_type="int8")
    x, sr = ler(arq)
    x16 = np.interp(np.linspace(0, len(x) - 1, int(len(x) * 16000 / sr)), np.arange(len(x)), x).astype(np.float32)
    segs, _ = _w.transcribe(x16, language="pt", vad_filter=False)
    return " ".join(s.text.strip() for s in segs), len(x) / sr


def nota(ouvido, alvo):
    return difflib.SequenceMatcher(None, normal(ouvido), normal(alvo)).ratio()


def aparar(x, sr, lim=0.012):
    env = np.convolve(np.abs(x), np.ones(int(sr * 0.01)) / int(sr * 0.01), "same")
    voz = np.where(env > lim)[0]
    if not len(voz):
        return x
    return x[max(0, voz[0] - int(sr * 0.03)): min(len(x), voz[-1] + int(sr * 0.06))]


def escolher():
    escolha = {}
    for k, f in enumerate(FRASES):
        op = []
        for arq in sorted(VOX.glob(f"f{k}_*.wav")):
            ouvido, dur = ouvir(arq)
            op.append((nota(ouvido, f), -dur, arq.stem.split("_")[1], ouvido))  # contra o texto do roteiro, não o "falado"
        if not op:
            print(f"f{k}: SEM TOMADA")
            continue
        op.sort(reverse=True)
        escolha[str(k)] = int(op[0][2])
        for n, d, s, ouvido in op:
            alerta = "  <- refaça (uma)" if s == op[0][2] and n < 0.9 else ""
            print(f"f{k} tomada {s}: {n:.2f} {-d:.1f}s | {ouvido}{alerta}")
    (VOX / "escolha.json").write_text(json.dumps(escolha), encoding="utf-8")
    print("Confira à mão: a palavra do CTA e as palavras-chave têm de aparecer na transcrição (nota alta não basta).")


def main():
    if ETAPA == "falas":
        gerar([pedido(k, 11) for k in range(len(FRASES))], "falas")
        escolher()
    elif ETAPA == "uma":
        ks = [int(k) for k in sys.argv[3].split(",")]
        s = int(sys.argv[4]) if len(sys.argv) > 4 else 37
        gerar([pedido(k, s) for k in ks], f"uma_{s}")
        escolher()
    elif ETAPA == "escolher":
        escolher()
    elif ETAPA == "juntar":
        escolha = json.loads((VOX / "escolha.json").read_text(encoding="utf-8"))
        ritmo = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
        partes, mapa, t, sr = [], [], 0.0, 48000
        pausa = np.zeros(int(sr * rot.get("pausa", 0.12)), dtype=np.float32)
        for k, f in enumerate(FRASES):
            x, sr = ler(VOX / f"f{k}_{escolha[str(k)]}.wav")
            x = aparar(x, sr)
            if ritmo != 1.0:
                tmp, tmp2 = VOX / f"_r{k}.wav", VOX / f"_r{k}b.wav"
                with wave.open(str(tmp), "wb") as w:
                    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
                    w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
                subprocess.run([FF, "-y", "-loglevel", "error", "-i", str(tmp), "-af", f"atempo={ritmo}", "-ar", str(sr), str(tmp2)], check=True)
                x, sr = ler(tmp2)
            mapa.append({"inicio": round(t, 3), "fim": round(t + len(x) / sr, 3), "texto": f})
            partes += [x, pausa]
            t += (len(x) + len(pausa)) / sr
        voz = np.concatenate(partes[:-1])
        bruto = VOX / "_voz_bruta.wav"
        with wave.open(str(bruto), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
            w.writeframes((np.clip(voz, -1, 1) * 32767).astype("<i2").tobytes())
        subprocess.run([FF, "-y", "-loglevel", "error", "-i", str(bruto), "-af",
                        "highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=7",
                        "-ar", "48000", "-ac", "1", "-sample_fmt", "s16", str(AUD / "voz.wav")], check=True)
        subprocess.run([FF, "-y", "-loglevel", "error", "-i", str(AUD / "voz.wav"), "-ar", "16000", str(AUD / "voz_16k.wav")], check=True)
        (AUD / "falas.json").write_text(json.dumps({"duracao": round(len(voz) / sr, 3), "falas": mapa}, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"voz.wav: {len(voz) / sr:.1f} s")
    elif ETAPA == "ref":
        wav, ini, fim, texto = sys.argv[3], sys.argv[4], sys.argv[5], sys.argv[6]
        subprocess.run([FF, "-y", "-loglevel", "error", "-i", wav, "-ss", ini, "-to", fim, "-ac", "1", "-ar", "48000",
                        "-af", f"afade=t=out:st={float(fim) - float(ini) - 0.15:.2f}:d=0.15", str(REF)], check=True)
        (SKILL / "assets" / "voz" / "ref_kaio.txt").write_text(texto + "\n", encoding="utf-8")
        ouvido, dur = ouvir(REF)
        print(f"ref_kaio: {dur:.1f} s, bate com o texto {nota(ouvido, texto):.2f} | {ouvido}")
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
