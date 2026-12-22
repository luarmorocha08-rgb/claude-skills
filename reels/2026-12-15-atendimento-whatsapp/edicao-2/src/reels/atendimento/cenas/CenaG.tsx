import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** G · "com uma IA atendendo seu WhatsApp." — a assistente surge ao lado do celular */
const T = cena("d2");
export const CenaG: React.FC = () => {
  const f = useCurrentFrame();
  const fI = T.quando("d2", "IA");
  const fA = T.quando("d2", "atendendo");
  return (
    <AbsoluteFill>
      <Fundo2 cor="#0E2A2A" />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(63,217,138,0.35) 0%, rgba(0,0,0,0) 60%)", opacity: clamp((f - fI) / 8) }} />
      <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${pula(f, fI - 2, 10)})`, transformOrigin: "450px 520px" }}>
        <Assistente x={450} y={640} cel={30} f={f} />
      </div>
      <Etiqueta texto="ATENDE 24 HORAS" x={450} y={860} f={f} ini={fA} fundo="#0F8048" tam={44} />
      <Relogio hora="22:47" rotulo="NOITE" x={450} y={170} tam={110} />
      <Selo />
    </AbsoluteFill>
  );
};
