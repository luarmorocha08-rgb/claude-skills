import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, clamp, estala, lerp, rev } from "../base";
import { Foto, Janela, Marca } from "../pecas";

/** E · "No lugar onde eu testava, tava tudo certo." — a prévia (o lugar de teste) com o painel limpo; ✓ em "certo" */
const T = cena("c1");
const CERTO = T.quando("c1", "certo") - 3;

export const CenaE: React.FC = () => {
  const f = useCurrentFrame();
  const k = estala(rev(f, 0, 9));
  return (
    <AbsoluteFill style={{ background: "#F3F0E7" }}>
      <Janela titulo="Prévia · lugar de teste" x={90} y={70} w={720} h={930} style={{ transform: `translateY(${lerp(80, 0, k)}px)`, opacity: clamp(k * 2) }}>
        <Foto v="limpo" r={{ x: 0, y: 0, w: 390 }} box={{ w: 714, h: 854 }} />
      </Janela>
      <Marca ok x={760} y={900} f={f} ini={CERTO} />
    </AbsoluteFill>
  );
};
