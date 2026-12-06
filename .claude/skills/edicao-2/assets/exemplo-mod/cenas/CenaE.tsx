import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, estala, lerp, rev } from "../base";
import { Mesa } from "../cenarios";
import { CARTUCHOS, Caranguejo, Cartucho } from "../pixel";

/**
 * E · "A primeira é fazer as suas sessões do Claude"
 * O cartucho 1 (CONECTA) em cima da mesa, grande; em "sessões" o caranguejo sobe por trás dele.
 */
const T = cena("c1");
const SOBE = T.quando("c1", "sessões") - 3;

export const CenaE: React.FC = () => {
  const f = useCurrentFrame();
  const entra = estala(rev(f, 0, 8));
  const sobe = estala(rev(f, SOBE, 7));
  const balanco = Math.sin(f * 0.12) * 2;
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + f * 0.0012})`, transformOrigin: "50% 70%" }}>
      <Mesa />
      {/* o caranguejo fica atrás do cartucho e aparece por cima dele */}
      <Caranguejo x={450} y={lerp(250, 110, sobe)} cel={9} feliz={sobe > 0.9} />
      <Cartucho def={CARTUCHOS[0]} x={345} y={88} l={210} rot={balanco} style={{ transform: `scale(${entra}) rotate(${balanco}deg)`, transformOrigin: "50% 100%" }} />
    </AbsoluteFill>
  );
};
