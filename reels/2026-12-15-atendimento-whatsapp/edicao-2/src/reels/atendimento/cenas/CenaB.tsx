import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** B · "Você respondeu às oito da manhã." — o relógio corre de 22:47 até 08:02 e o céu clareia */
const T = cena("a2");
export const CenaB: React.FC = () => {
  const f = useCurrentFrame();
  const fM = T.quando("a2", "manhã");
  const k = suave(clamp(f / Math.max(1, fM)));
  const min = lerp(22 * 60 + 47, 24 * 60 + 8 * 60 + 2, k);
  const dia = k > 0.85 ? 1 : 0;
  return (
    <AbsoluteFill>
      <Fundo2 cor={k > 0.85 ? "#FFE9C7" : `rgb(${lerp(11, 255, k * k)}, ${lerp(47, 233, k * k)}, ${lerp(82, 199, k * k)})`} />
      <Relogio hora={hhmm(min)} rotulo={dia ? "MANHÃ" : "…"} noite={!dia} x={450} y={360} tam={230} />
      <Etiqueta texto="9H15 SEM RESPOSTA" x={450} y={640} f={f} ini={fM - 2} fundo="#E0352B" tam={40} />
      <Selo />
    </AbsoluteFill>
  );
};
