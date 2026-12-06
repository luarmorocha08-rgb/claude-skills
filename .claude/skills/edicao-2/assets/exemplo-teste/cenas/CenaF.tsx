import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, clamp, estala, lerp, rev, rnd } from "../base";
import { Foto, Janela, Marca } from "../pecas";

/** F · "Fora dele, quebrou." — o mesmo painel aberto direto no navegador, com o defeito; ✕ e tremida em "quebrou" */
const T = cena("c2");
const QUEBROU = T.quando("c2", "quebrou") - 3;

export const CenaF: React.FC = () => {
  const f = useCurrentFrame();
  const k = estala(rev(f, 0, 8));
  const treme = f >= QUEBROU && f < QUEBROU + 8 ? (rnd(f * 5.1) - 0.5) * 30 : 0;
  return (
    <AbsoluteFill style={{ background: "#F3F0E7" }}>
      <Janela
        titulo=""
        url="painel.html · aberto direto no navegador"
        x={90}
        y={70}
        w={720}
        h={930}
        style={{ transform: `translate(${treme}px, ${lerp(80, 0, k)}px)`, opacity: clamp(k * 2) }}
      >
        <Foto v="bug" r={{ x: 0, y: 372, w: 390 }} box={{ w: 714, h: 854 }} />
      </Janela>
      <Marca ok={false} x={760} y={900} f={f} ini={QUEBROU} />
    </AbsoluteFill>
  );
};
