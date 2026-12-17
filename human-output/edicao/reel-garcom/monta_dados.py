"""Gera src/dados.ts (cenas e linhas do chip) a partir das palavras da gravação (Whisper) e da
tabela de batidas abaixo. Também grava sons.json resolvido (frames absolutos) para o mix.
Uso: python3 monta_dados.py <palavras.json>"""
import json, sys, unicodedata
from pathlib import Path

AQUI = Path(__file__).resolve().parent
FPS = 30
PAL = json.load(open(sys.argv[1]))

# o que o Whisper ouviu torto -> o que foi dito (a legenda segue a fala)
CORRIGE = {38: "sexta", 39: "à noite,", 70: "mesas", 73: "atendidas.", 82: "QR", 83: "Code", 117: "Tá,"}
for k, v in CORRIGE.items(): PAL[k]["w"] = v
PAL[0]["ini"] = max(PAL[0]["ini"], 0.0)

# batidas: (id, primeira palavra, modo, clipe 3D, segundo do clipe, foco vertical %, sons)
# sons: [palavra (índice relativo à cena ou texto), deslocamento em frames, som]
B = [
    ("A", 0,   "cartao", "m2", 0.9, 34, [("@0", 0, "whoosh_grande"), ("3D", 0, "pop_grave")]),
    ("B", 5,   "cartao", "c3", 0.4, 50, [("emprego", 0, "carimbo"), ("garçom", 4, "ding")]),
    ("C", 10,  "cartao", "m3", 0.2, 52, [("@0", 0, "whoosh"), ("primeira", 0, "tique"), ("pergunta", 0, "tique")]),
    ("D", 22,  "cartao", "c4", 3.2, 50, [("não", 0, "carimbo"), ("não", 2, "ding_agudo")]),
    ("E", 27,  "cartao", "c1", 2.6, 52, [("@0", 0, "whoosh"), ("chata", 0, "risco")]),
    ("F", 36,  "cheia",  "c1", 0.0, 50, [("@0", 0, "whoosh_grande"), ("cheia", 0, "pop_grave")]),
    ("G", 42,  "cartao", "m1", 0.0, 50, [("anota", 0, "tecla"), ("anota", 3, "tecla"), ("pedido", 0, "tecla"), ("mesa", 0, "pop")]),
    ("H", 54,  "cartao", "c1", 3.6, 52, [("@0", 0, "whoosh"), ("ideia", 0, "pop")]),
    ("I", 63,  "cartao", "m1", 3.4, 50, [("corre", 0, "whoosh"), ("conta", 0, "tique")]),
    ("J", 67,  "cartao", "c1", 4.6, 54, [("esperando", 0, "tique"), ("esperando", 5, "tique"), ("esperando", 10, "tique"), ("atendidas", 0, "pop_grave")]),
    ("K", 74,  "cartao", "c2", 0.0, 60, [("@0", 0, "whoosh_grande"), ("3D", 0, "pop")]),
    ("L", 78,  "cartao", "c2", 0.9, 58, [("escaneia", 0, "tique"), ("QR", 0, "ding_agudo")]),
    ("M", 86,  "cheia",  "m2", 0.7, 50, [("@0", 0, "whoosh"), ("realidade", 0, "whoosh_grande"), ("aumentada", 4, "ding")]),
    ("N", 93,  "cheia",  "c2", 1.3, 50, [("mesa", 0, "pop_grave"), ("real", 0, "ding_agudo")]),
    ("O", 100, "cartao", "m2", 3.0, 36, [("exatamente", 0, "pop"), ("chegar", 0, "ding")]),
    ("P", 107, "cartao", "c2", 3.2, 52, [("escolhe", 0, "tecla"), ("pede", 0, "tecla"), ("conta", 0, "tecla"), ("toque", 0, "pop"), ("toque", 2, "ding_agudo")]),
    ("Q", 117, "cartao", "c3", 0.4, 52, [("@0", 0, "whoosh_grande"), ("garçom", 0, "pop_grave")]),
    ("R", 121, "cartao", "c3", 2.6, 48, [("nenhuma", 0, "risco"), ("tecnologia", 0, "tique")]),
    ("S", 130, "cheia",  "c3", 3.4, 50, [("@0", 0, "whoosh"), ("receber", 0, "pop"), ("sugerir", 0, "pop"), ("puxar", 0, "pop")]),
    ("T", 140, "cartao", "m3", 3.0, 50, [("resolver", 0, "carimbo"), ("voltar", 0, "ding")]),
    ("U", 149, "cartao", "c4", 0.4, 50, [("@0", 0, "whoosh"), ("erro", 0, "risco")]),
    ("V", 153, "cartao", "m4", 1.6, 50, [("girando", 0, "whoosh"), ("rápido", 0, "pop")]),
    ("W", 157, "cheia",  "c4", 3.6, 54, [("@0", 0, "whoosh_grande"), ("atendendo", 0, "ding"), ("correndo", 0, "pop")]),
    ("X", 165, "cartao", "m4", 4.0, 50, [("@0", 0, "whoosh"), ("negócio", 0, "pop_grave")]),
    ("Y", 171, "cartao", "cta", 0.0, 50, [("Comenta", 0, "tique"), ("3D", -1, "tecla"), ("3D", 1, "tecla"), ("3D", 4, "ding"), ("mostro", 0, "whoosh"), ("mostro", 2, "ding_agudo")]),
]
FIM_S = 51.87

def fr(s): return int(round(s * FPS))

def norm(s): return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower().strip(".,:;!?")

cenas, sons = [], []
for k, (cid, p0, modo, clipe, desde, foco, sns) in enumerate(B):
    p1 = B[k + 1][1] if k + 1 < len(B) else len(PAL)
    ini = 0 if k == 0 else fr(PAL[p0]["ini"]) - 2          # corta um tiquinho antes da palavra
    fim = fr(FIM_S) if k + 1 == len(B) else fr(PAL[p1]["ini"]) - 2
    palavras = PAL[p0:p1]
    cenas.append({"id": cid, "ini": ini, "fim": fim, "faixa": modo, "clipe": clipe, "desde": desde, "foco": foco,
                  "texto": " ".join(p["w"] for p in palavras)})
    for anc, d, som in sns:
        if anc.startswith("@"): f = ini + int(anc[1:])
        else:
            ach = [p for p in palavras if norm(p["w"]).startswith(norm(anc))]
            if not ach: print("palavra não achada", cid, anc); continue
            f = fr(ach[0]["ini"])
        sons.append({"f": f + d, "som": som})

# ── linhas do chip: o mesmo critério do legenda.ts (1 a 3 palavras, sem terminar em artigo) ──
FRACAS = set("a o as os e de da do das dos em no na nos nas um uma que com pra pro por ou se me te seu sua seus suas meu minha meus minhas para vez".split())
MAX = 23
def letras(ps): return sum(len(p["w"]) for p in ps) + len(ps) - 1
def divide(ps):
    n = len(ps); melhor = [float("inf")] * (n + 1); antes = [-1] * (n + 1); melhor[0] = 0
    for j in range(1, n + 1):
        for i in range(max(0, j - 4), j):
            ln = ps[i:j]; l = letras(ln)
            if l > MAX and len(ln) > 1: continue
            c = 1.4 + (0.8 if len(ln) == 4 else 0) + (2.5 if len(ln) == 1 and n > 1 else 0)
            ult = norm(ln[-1]["w"])
            if j < n and ult in FRACAS: c += 4
            if l > 19: c += (l - 19) * 0.5
            c += abs(l - 13) * 0.08
            if melhor[i] + c < melhor[j]: melhor[j] = melhor[i] + c; antes[j] = i
    out, j = [], n
    while j > 0: out.insert(0, ps[antes[j]:j]); j = antes[j]
    return out

linhas = []
for c, (cid, p0, *_ ) in zip(cenas, B):
    k = B.index(next(b for b in B if b[0] == cid))
    p1 = B[k + 1][1] if k + 1 < len(B) else len(PAL)
    trecho, trechos = [], []
    for p in PAL[p0:p1]:
        trecho.append(p)
        if p["w"][-1] in ".,:;!?": trechos.append(trecho); trecho = []
    if trecho: trechos.append(trecho)
    for t in trechos:
        for g in divide(t):
            linhas.append({"cena": cid, "at": max(c["ini"], fr(g[0]["ini"]) - 1), "texto": " ".join(p["w"] for p in g).upper().strip(",.")})
for a, b in zip(linhas, linhas[1:]): a["end"] = b["at"] if b["cena"] == a["cena"] or b["at"] - a["at"] < 60 else a["at"] + 45
linhas[-1]["end"] = fr(FIM_S)
for l in linhas: l["texto"] = l["texto"].replace("?", "").replace("!", "")

ts = "/* GERADO por monta_dados.py: não edite à mão */\n"
ts += f"export const FIM = {fr(FIM_S)};\n"
ts += "export type DefCena = { id: string; ini: number; fim: number; faixa: string; clipe: string; desde: number; foco: number; texto: string };\n"
ts += "export const CENAS: DefCena[] = " + json.dumps(cenas, ensure_ascii=False, indent=1) + ";\n"
ts += "export const LINHAS: { cena: string; at: number; end: number; texto: string }[] = " + json.dumps(linhas, ensure_ascii=False, indent=1) + ";\n"
ts += "/** frame (absoluto) em que cada palavra é dita */\nexport const PALAVRAS: { w: string; at: number }[] = " + json.dumps([{"w": p["w"], "at": fr(p["ini"])} for p in PAL], ensure_ascii=False) + ";\n"
(AQUI / "src" / "dados.ts").write_text(ts, encoding="utf8")
(AQUI / "sons.json").write_text(json.dumps(sons, indent=0), encoding="utf8")
for c in cenas: print(f'{c["id"]} {c["faixa"]:6} {c["clipe"]} {(c["fim"]-c["ini"])/FPS:4.1f}s  {c["texto"]}')
print(len(linhas), "linhas de legenda;", len(sons), "sons")
