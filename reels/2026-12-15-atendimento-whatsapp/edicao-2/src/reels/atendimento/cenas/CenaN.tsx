import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** N · "Sem menu chato de digite um." — o menu "Digite 1 / 2 / 3" riscado */
const T = cena("g2");
export const CenaN: React.FC = () => {
  const f = useCurrentFrame();
  const fD = T.quando("g2", "digite");
  const r = sai(rev(f, fD, 7));
  return (
    <AbsoluteFill>
      <Fundo2 cor="#F6EEE2" />
      <div style={{ position: "absolute", left: 100, top: 260, width: 700, background: "#FFFFFF", borderRadius: 26, padding: "40px 46px", fontFamily: FT.mono, fontWeight: 700, fontSize: 44, lineHeight: 1.8, color: COR.tinta, boxShadow: "0 20px 50px rgba(0,0,0,0.12)", filter: `grayscale(${r})`, opacity: 1 - r * 0.35, transform: `scale(${pula(f, -4)})` }}>
        Digite 1 para orçamento<br />Digite 2 para horários<br />Digite 3 para atendente
      </div>
      <div style={{ position: "absolute", left: 80, top: 410, height: 22, width: 740 * r, background: "#E0352B", borderRadius: 11, transform: "rotate(-8deg)", boxShadow: "0 0 20px rgba(224,53,43,0.6)" }} />
      <Marca ok={false} x={450} y={860} d={150} f={f} ini={fD + 5} />
      <Selo />
    </AbsoluteFill>
  );
};
