"""Gera cenas/eventos_<ID>.json a partir de sons.json, com os sons presos às PALAVRAS da narração.
Assim, quando a voz muda (provisória -> a gravada pelo Kaio), basta rodar alinhar.py e depois:
    python src/reels/mod/sons.py
Cada som em sons.json é [âncora, deslocamento, som]: a âncora é uma palavra da cena ("posto";
"de#2" para a segunda ocorrência), "@N" para o frame N desde o início da cena, ou "fim" para o
último frame da cena (com deslocamento negativo).
"""
import json
import unicodedata
from pathlib import Path

AQUI = Path(__file__).resolve().parent
TEMPOS = AQUI.parents[2] / "audio" / AQUI.name / "tempos.json"


def norm(s):
    return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower().strip(".,:;!?")


tempos = json.loads(TEMPOS.read_text(encoding="utf8"))
spec = json.loads((AQUI / "sons.json").read_text(encoding="utf8"))
for cena in tempos["cenas"]:
    cid = cena["id"]
    ini, fim = tempos["blocos"][cena["segs"][0]][0], tempos["blocos"][cena["segs"][-1]][1]
    palavras = [(norm(p["w"]), p["at"]) for l in tempos["linhas"] if l["seg"] in cena["segs"] for p in l["palavras"]]
    eventos = []
    for ancora, desloc, som in spec.get(cid, []):
        if ancora.startswith("@"):
            f = int(ancora[1:])
        elif ancora == "fim":
            f = fim - ini
        else:
            nome, _, n = ancora.partition("#")
            achadas = [at for w, at in palavras if w.startswith(norm(nome))]
            if len(achadas) < int(n or 1):
                print(f"  {cid}: palavra '{ancora}' não achada, som {som} ignorado")
                continue
            f = achadas[int(n or 1) - 1] - ini
        f += desloc
        if 0 <= f < fim - ini:
            eventos.append({"f": f, "som": som})
    eventos.sort(key=lambda e: e["f"])
    (AQUI / "cenas" / f"eventos_{cid}.json").write_text(json.dumps(eventos, indent=1), encoding="utf8")
    print(cid, len(eventos), "sons")
