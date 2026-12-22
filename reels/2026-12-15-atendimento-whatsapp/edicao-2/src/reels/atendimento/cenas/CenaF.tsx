import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** F · "Agora olha a mesma noite," — rebobina: o relógio volta para 22:47, a cidade escurece */
const T = cena("d1");
export const CenaF: React.FC = () => {
  const f = useCurrentFrame();
  const k = suave(clamp(f / Math.max(1, T.dur - 6)));
  const min = lerp(24 * 60 + 8 * 60 + 2, 22 * 60 + 47, k);
  return (
    <AbsoluteFill style={{ filter: k < 1 ? `saturate(${0.5 + k * 0.5}) contrast(1.1)` : "none" }}>
      <div style={{ position: "absolute", inset: 0 }}><Cidade f={-f * 3} altura={182} /></div>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.07) 0 3px, transparent 3px 8px)", transform: `translateY(${(f * 5) % 8}px)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: FT.ui, fontWeight: 900, fontSize: 190, color: "#FFFFFF", letterSpacing: -30, opacity: 0.5 + 0.5 * Math.abs(Math.sin(f * 0.3)), textShadow: "0 0 30px rgba(120,200,255,0.9)" }}>◀◀</div>
      <Relogio hora={hhmm(min)} rotulo="A MESMA NOITE" x={450} y={330} tam={210} />
      <Selo />
    </AbsoluteFill>
  );
};
