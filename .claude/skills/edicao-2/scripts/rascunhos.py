r"""Rascunho de cena da edição 2 para cada cena do roteiro que ainda não tem uma.

    python rascunhos.py <slug> [--projeto caminho]

Rode logo depois do alinhar.py (skill reel-blocos-papel). O alinhar.py cria rascunhos do kit de
blocos e papel (importam ../papel e ../voxel, que este kit não tem, e o reel não compila): este
script troca esses por um rascunho da edição 2 e cria o que faltar. Cena já encenada não é tocada.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path.home() / ".claude" / "skills" / "reel-blocos-papel" / "scripts"))
from comum import Reel, argumentos  # noqa: E402

MODELO = '''import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, quadro } from "../base";
import { Caranguejo } from "../pixel";

/**
 * __ID__ · __FALA_COMENTARIO__
 * RASCUNHO: troque por uma cena encenada (pixel art no cartão ou uma tela do app), com cada coisa
 * entrando numa palavra da fala (T.quando). Coordenadas do cartão: 900 x 440 (modo "cheia": 900 x 1090).
 */
const T = cena(__SEGS__);

export const Cena__ID__: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#F6EEE2" }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 36, fontFamily: FT.ui, fontSize: 34, fontWeight: 700, color: COR.tinta }}>{__FALA__}</div>
      <Caranguejo x={450} y={400} cel={10} anda={f < T.dur / 2 ? quadro(f, 5) : 0} />
    </AbsoluteFill>
  );
};
'''

slug, projeto, _ = argumentos()
reel = Reel(slug, projeto)
rot = reel.roteiro()
texto = {sid: t for frase in rot["frases"] for sid, t in frase}
feitos = []
for c in rot["cenas"]:
    arq = reel.cenas / f"Cena{c['id']}.tsx"
    if arq.exists():
        atual = arq.read_text(encoding="utf-8")
        if not ("RASCUNHO" in atual and ('from "../papel"' in atual or 'from "../voxel"' in atual)):
            continue
    fala = " / ".join(texto[s] for s in c["segs"])
    corpo = (MODELO.replace("__ID__", c["id"]).replace("__SEGS__", ", ".join(json.dumps(s) for s in c["segs"]))
             .replace("__FALA_COMENTARIO__", '"' + fala.replace("*/", "") + '"').replace("__FALA__", json.dumps(fala, ensure_ascii=False)))
    arq.write_text(corpo, encoding="utf-8", newline="\n")
    feitos.append(c["id"])
print("rascunhos da edição 2:", ", ".join(feitos) if feitos else "nenhum (todas as cenas já existem)")
