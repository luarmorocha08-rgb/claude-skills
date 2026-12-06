import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, lerp, rev, sai } from "../base";
import { CARTUCHOS, Cartucho, Console } from "../pixel";
import { PainelUso } from "../ui";

/**
 * K · "A segunda forma é otimizar o seu uso"
 * O cartucho 2 (ECONOMIA) desce no console; em "otimizar", corte para o painel de uso do Claude
 * com as barras enchendo.
 */
const T = cena("f1");
const USO = T.quando("f1", "otimizar") - 2;

export const CenaK: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= USO) {
    return (
      <AbsoluteFill style={{ transform: `scale(${1.04 - (f - USO) * 0.0012})`, transformOrigin: "50% 30%" }}>
        <PainelUso cheio={sai(rev(f, USO, 16))} />
      </AbsoluteFill>
    );
  }
  const desce = sai(rev(f, 1, 9));
  return (
    <AbsoluteFill style={{ background: "#26305C" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, bottom: 0, background: "#1D2549" }} />
      <Cartucho def={CARTUCHOS[1]} x={380} y={lerp(-200, 110, desce)} l={140} />
      <Console x={450} y={420} l={400} luz={f >= 10} />
    </AbsoluteFill>
  );
};
