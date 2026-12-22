import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** I · "se apresenta como assistente, sem fingir ser gente," — o balão com "assistente virtual" destacado */
const T = cena("e2");
export const CenaI: React.FC = () => {
  const f = useCurrentFrame();
  const fA = T.quando("e2", "assistente");
  const fG = T.quando("e2", "gente");
  const m = clamp((f - fA + 2) / 6);
  return (
    <AbsoluteFill>
      <Fundo2 cor="#F6EEE2" />
      <div style={{ position: "absolute", left: 80, top: 240, width: 740, background: "#FFFFFF", borderRadius: 34, borderBottomLeftRadius: 8, padding: "40px 44px", fontFamily: FT.ui, fontSize: 48, lineHeight: 1.3, color: "#111B21", boxShadow: "0 20px 50px rgba(0,0,0,0.12)", transform: `scale(${pula(f, -4)})`, transformOrigin: "0 100%" }}>
        Oi, Lucas! Sou a{" "}
        <span style={{ background: `rgba(63,217,138,${0.45 * m})`, boxShadow: m > 0 ? `0 0 0 ${5 * m}px #0F8048` : "none", borderRadius: 8, padding: "0 6px", fontWeight: 800 }}>assistente virtual</span> da Marcos Refrigeração.
      </div>
      <Assistente x={180} y={820} cel={14} f={f} />
      <Etiqueta texto="SEM FINGIR SER GENTE" x={540} y={760} f={f} ini={fG - 3} tam={38} />
      <Marca ok x={540} y={900} d={130} f={f} ini={fG} />
      <Selo />
    </AbsoluteFill>
  );
};
