import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** A · "Ele chamou às dez e quarenta e sete da noite." — a cidade à noite, o relógio 22:47, a mensagem do Lucas */
const T = cena("a1");
export const CenaA: React.FC = () => {
  const f = useCurrentFrame();
  const fCh = T.quando("a1", "chamou");
  const fH = T.quando("a1", "dez");
  return (
    <AbsoluteFill style={{ background: "#0B2F52" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + f * 0.0008})`, transformOrigin: "50% 60%" }}><Cidade f={f} altura={182} /></div>
      <Relogio hora="22:47" rotulo="NOITE" x={450} y={230} s={pula(f, fH - 3)} />
      <Conversa f={f} nome="Marcos Refrigeração" status="visto por último hoje às 21:10" x={110} y={430} w={680} h={600} tam={31}
        msgs={[{ lado: "out", texto: "Boa noite! O ar aqui de casa parou. Vocês conseguem vir amanhã cedo?", hora: "22:47", ini: fCh - 2, lido: false }]} />
      <Selo />
    </AbsoluteFill>
  );
};
