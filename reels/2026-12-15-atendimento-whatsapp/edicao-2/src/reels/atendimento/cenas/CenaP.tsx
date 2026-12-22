import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** P · "Só para de perder cliente enquanto dorme." — o quarto à noite: ele dorme, o celular trabalha */
const T = cena("h2");
export const CenaP: React.FC = () => {
  const f = useCurrentFrame();
  const fD = T.quando("h2", "dorme");
  const pulso = 0.6 + 0.4 * Math.sin(f * 0.3);
  return (
    <AbsoluteFill>
      <Quarto f={f} celularAceso={pulso} />
      <Zs f={f} x={290} y={560} />
      <Brilho x={816} y={710} k={pulso} />
      <Etiqueta texto="3 CLIENTES AGENDADOS" x={450} y={300} f={f} ini={fD - 3} fundo="#0F8048" tam={40} />
      <Selo />
    </AbsoluteFill>
  );
};
