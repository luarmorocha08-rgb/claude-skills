import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** L · "e te entrega tudo resumido." — o card do resumo, linha por linha */
const T = cena("f2");
export const CenaL: React.FC = () => {
  const f = useCurrentFrame();
  const fR = T.quando("f2", "resumido");
  return (
    <AbsoluteFill>
      <Fundo2 cor="#0E2A2A" />
      <Resumo f={f} ini={0} linhasIni={[3, 7, 11, fR - 2]} />
      <Selo />
    </AbsoluteFill>
  );
};
