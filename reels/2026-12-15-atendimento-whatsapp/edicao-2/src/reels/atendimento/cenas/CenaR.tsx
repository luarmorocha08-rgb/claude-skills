import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** R · "que eu te mostro como isso fica no seu negócio." — o CTA fica, e a mensagem chega na DM */
const T = cena("i2");
export const CenaR: React.FC = () => {
  const f = useCurrentFrame();
  const fN = T.quando("i2", "negócio");
  return (
    <AbsoluteFill style={{ background: "#FFFFFF" }}>
      <div style={{ position: "absolute", left: 0, top: 120, width: 640, height: 313, transform: `scale(${900 / 640})`, transformOrigin: "0 0" }}>
        <CardCTA2 seguindo comentario="ATENDIMENTO" rodape="te mostro como fica no seu negócio" />
      </div>
      <div style={{ position: "absolute", left: 120, top: 650, width: 660, transform: `translateY(${(1 - sai(rev(f, 4, 10))) * 200}px)`, opacity: clamp((f - 4) / 6), background: "#F0F2F5", borderRadius: 30, padding: "30px 34px", fontFamily: FT.ui, boxShadow: "0 16px 40px rgba(0,0,0,0.12)" }}>
        <div style={{ fontFamily: FT.mono, fontWeight: 700, fontSize: 24, letterSpacing: "0.14em", color: COR.cinza }}>NA SUA DM</div>
        <div style={{ fontSize: 34, fontWeight: 700, color: COR.tinta, marginTop: 8 }}>Como a IA atenderia o seu negócio</div>
      </div>
      <Etiqueta texto="@RAMOSRAUL.IA" x={450} y={990} f={f} ini={fN - 2} tam={40} />
    </AbsoluteFill>
  );
};
