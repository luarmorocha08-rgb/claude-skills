import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, digita, lerp, rev, sai } from "../base";
import { Caranguejo, ENVELOPE, Sprite } from "../pixel";
import { Aviso, EmailEnviado, EmailNovo, pisca } from "../ui";

/**
 * I · "o outro faz a abordagem."
 * O carteiro escreve o e-mail para a academia (texto digitando); em "abordagem" ele sai voando com
 * o envelope e a caixa de saída mostra o aviso "Mensagem enviada".
 */
const T = cena("d2");
const ASSUNTO = "Agendamento online pra Ferro Forte";
const CORPO = "Oi, Marcos! Vi que a Ferro Forte só agenda por telefone. A gente coloca agendamento online em uma semana. Topa uma call na terça?";
const ENVIOU = Math.max(T.quando("d2", "abordagem") + 3, T.dur - 13);

export const CenaI: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= ENVIOU) {
    const g = f - ENVIOU;
    const voa = sai(rev(g, 0, 12));
    return (
      <AbsoluteFill>
        <EmailEnviado para="Marcos" assunto={ASSUNTO} />
        <Aviso texto="Mensagem enviada." style={{ left: 100, bottom: 30 }} />
        <Caranguejo x={lerp(760, 900, voa)} y={lerp(410, 120, voa)} cel={9} acessorio="carteiro" rot={-10} anda={Math.floor(f / 3) % 2} />
        <Sprite mapa={ENVELOPE.mapa} cores={ENVELOPE.cores} cel={7} x={lerp(830, 960, voa)} y={lerp(380, 90, voa)} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + f * 0.0015})`, transformOrigin: "20% 50%" }}>
      <EmailNovo assunto={ASSUNTO} para="Marcos" corpo={digita(CORPO, f, 0, ENVIOU - 4)} cursor={pisca(f)} />
      <Caranguejo x={780} y={420} cel={9} acessorio="carteiro" anda={Math.floor(f / 4) % 2} />
      <Sprite mapa={ENVELOPE.mapa} cores={ENVELOPE.cores} cel={6} x={850} y={392} />
    </AbsoluteFill>
  );
};
