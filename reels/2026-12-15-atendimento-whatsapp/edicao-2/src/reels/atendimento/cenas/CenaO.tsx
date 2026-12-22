import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** O · "Você continua vendendo." — o dono com os agendamentos subindo */
const T = cena("h1");
export const CenaO: React.FC = () => {
  const f = useCurrentFrame();
  const fV = T.quando("h1", "vendendo");
  const barras = [3, 5, 4, 7, 9];
  return (
    <AbsoluteFill>
      <Fundo2 cor="#FFE9C7" />
      <div style={{ position: "absolute", left: 120, top: 150, width: 660, height: 540, background: "#FFFFFF", borderRadius: 30, boxShadow: "0 20px 50px rgba(0,0,0,0.12)" }}>
        <div style={{ position: "absolute", left: 36, top: 26, fontFamily: FT.mono, fontWeight: 700, fontSize: 30, letterSpacing: "0.12em", color: COR.tinta }}>CLIENTES AGENDADOS</div>
        {barras.map((b, i) => {
          const k = sai(rev(f, fV - 8 + i * 3, 10));
          return <div key={i} style={{ position: "absolute", left: 60 + i * 118, bottom: 40, width: 80, height: b * 44 * k, background: i === barras.length - 1 ? "#0F8048" : "#3FD98A", borderRadius: 10 }} />;
        })}
      </div>
      <Dono x={450} y={1060} cel={16} feliz />
      <Selo />
    </AbsoluteFill>
  );
};
