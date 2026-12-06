import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, rev } from "../base";
import { Carimbo, Destaque, Foto, centra, entre, ret } from "../pecas";

/**
 * D · "e os formulários de gasto e retirada, todos abertos." — a página com o defeito: em "gasto" o
 * formulário de gasto aberto (moldura), em "retirada" a câmera desce até o de retirada, em "abertos" o carimbo.
 */
const T = cena("b2");
const GASTO = T.quando("b2", "gasto") - 3;
const RET = T.quando("b2", "retirada") - 6;
const ABERTOS = T.quando("b2", "abertos") - 2;
const FG = ret("bug", "#formGasto");
const FR = ret("bug", "#formRet");
const R1 = centra({ ...FG, y: FG.y - 70, h: FG.h + 70 }, 390);
const R2 = centra({ ...FR, y: FR.y - 60, h: FR.h + 60 }, 390);

export const CenaD: React.FC = () => {
  const f = useCurrentFrame();
  const r = entre(R1, R2, rev(f, RET, 9));
  return (
    <AbsoluteFill>
      <Foto v="bug" r={r}>
        <Destaque r={r} c={FG} f={f} ini={GASTO} folga={5} />
        <Destaque r={r} c={FR} f={f} ini={RET + 9} folga={6} />
      </Foto>
      <Carimbo texto={["TUDO ABERTO"]} f={f} ini={ABERTOS} x={450} y={300} tam={92} />
    </AbsoluteFill>
  );
};
