import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** E · "Foi demora." — o carimbo DEMORA sobre o relógio parado */
const T = cena("c3");
export const CenaE: React.FC = () => {
  const f = useCurrentFrame();
  const fD = T.quando("c3", "demora");
  const treme = f >= fD && f < fD + 6 ? (f % 2 ? 8 : -8) : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${treme}px)` }}>
      <Fundo2 cor="#F6EEE2" />
      <Relogio hora="22:47 → 08:02" rotulo="SEM RESPOSTA" noite={false} x={450} y={360} tam={120} />
      <Carimbo texto="DEMORA" f={f} ini={fD - 2} x={450} y={680} tam={130} />
      <Selo />
    </AbsoluteFill>
  );
};
