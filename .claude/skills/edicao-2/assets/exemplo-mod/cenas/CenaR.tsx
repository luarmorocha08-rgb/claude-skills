import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, estala, rev } from "../base";
import { Estante, Sala } from "../cenarios";
import { CARTUCHOS, Caranguejo, Cartucho } from "../pixel";

/**
 * R · "Então, se você quer esses mods e mais,"
 * A estante da sala de novo, agora enchendo com seis cartuchos em sequência até "mais"; o caranguejo
 * de fone dança em cima do móvel.
 */
const T = cena("j1");
const COMECA = T.quando("j1", "mods") - 12;
const ULTIMO = T.quando("j1", "mais");
const passo = (ULTIMO - COMECA) / 5;

export const CenaR: React.FC = () => {
  const f = useCurrentFrame();
  const danca = Math.abs(Math.sin(f * 0.3)) * 14;
  return (
    <AbsoluteFill style={{ transform: `scale(${1.03 - f * 0.0005})`, transformOrigin: "50% 60%" }}>
      <Sala />
      <Estante x={120} y={162} w={660} h={228} tabuas={0} />
      {CARTUCHOS.map((c, k) => {
        const s = estala(rev(f, COMECA + k * passo, 6));
        return s > 0 ? <Cartucho key={c.n} def={c} x={156 + k * 102} y={256} l={90} style={{ transform: `scale(${s})`, transformOrigin: "50% 100%" }} /> : null;
      })}
      <Caranguejo x={720} y={162 - danca} cel={8} acessorio="fone" feliz anda={Math.floor(f / 5) % 2} />
    </AbsoluteFill>
  );
};
