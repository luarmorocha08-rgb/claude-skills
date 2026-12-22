import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** J · "e pergunta o que você precisa saber: qual serviço, qual bairro, que horário." — as 3 perguntas, cada uma na palavra */
const T = cena("e3", "e4");
const Pergunta: React.FC<{ y: number; p: string; r: string; f: number; ini: number }> = ({ y, p, r, f, ini }) => {
  const k = pula(f, ini);
  const kr = pula(f, ini + 7);
  return (
    <div style={{ position: "absolute", left: 70, top: y, width: 760, height: 210, transform: `scale(${k})` }}>
      <div style={{ position: "absolute", left: 0, top: 0, background: "#FFFFFF", borderRadius: 24, borderBottomLeftRadius: 6, padding: "16px 26px", fontFamily: FT.ui, fontSize: 40, fontWeight: 700, color: "#111B21", boxShadow: "0 6px 16px rgba(0,0,0,0.1)" }}>{p}</div>
      <div style={{ position: "absolute", right: 0, top: 96, background: "#D9FDD3", borderRadius: 24, borderBottomRightRadius: 6, padding: "16px 26px", fontFamily: FT.ui, fontSize: 38, color: "#111B21", transform: `scale(${kr})`, transformOrigin: "100% 100%", boxShadow: "0 6px 16px rgba(0,0,0,0.1)" }}>{r}</div>
    </div>
  );
};
export const CenaJ: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Fundo2 cor="#EFE7DD" />
      <div style={{ position: "absolute", left: 70, top: 70, fontFamily: FT.mono, fontWeight: 700, fontSize: 34, letterSpacing: "0.12em", color: COR.tinta, opacity: pula(f, -4) }}>O QUE VOCÊ PRECISA SABER</div>
      <Pergunta y={170} p="Qual o serviço?" r="Split de 12 mil parou de gelar." f={f} ini={T.quando("e4", "serviço") - 3} />
      <Pergunta y={470} p="Qual o seu bairro?" r="Jardim América." f={f} ini={T.quando("e4", "bairro") - 3} />
      <Pergunta y={770} p="Que horário fica bom?" r="Amanhã cedo!" f={f} ini={T.quando("e4", "horário") - 3} />
      <Selo />
    </AbsoluteFill>
  );
};
