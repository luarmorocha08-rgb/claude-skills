import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** D · "E não foi preço. Não foi qualidade..." — duas fichas riscadas: PREÇO e QUALIDADE */
const T = cena("c1", "c2");
const Ficha: React.FC<{ y: number; titulo: string; icone: string; f: number; ini: number; risca: number }> = ({ y, titulo, icone, f, ini, risca }) => {
  const k = pula(f, ini);
  const r = sai(rev(f, risca, 6));
  return (
    <div style={{ position: "absolute", left: 120, top: y, width: 660, height: 230, transform: `scale(${k})`, background: "#FFFFFF", borderRadius: 30, boxShadow: "0 16px 40px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", gap: 34, padding: "0 46px", opacity: 1 - r * 0.45 }}>
      <div style={{ fontSize: 110, fontFamily: FT.jersey, color: COR.coral, width: 120, textAlign: "center" }}>{icone}</div>
      <div style={{ fontFamily: FT.mono, fontWeight: 700, fontSize: 62, letterSpacing: "0.08em", color: COR.tinta }}>{titulo}</div>
      <div style={{ position: "absolute", left: 30, top: 105, height: 18, width: 600 * r, background: "#E0352B", borderRadius: 9, transform: "rotate(-4deg)" }} />
    </div>
  );
};
export const CenaD: React.FC = () => {
  const f = useCurrentFrame();
  const fP = T.quando("c1", "preço");
  const fQ = T.quando("c2", "qualidade");
  return (
    <AbsoluteFill>
      <Fundo2 cor="#F6EEE2" />
      <Ficha y={250} titulo="PREÇO" icone="$" f={f} ini={0} risca={fP} />
      <Ficha y={590} titulo="QUALIDADE" icone="★" f={f} ini={T.t("c2") - 4} risca={fQ + 2} />
      <Selo />
    </AbsoluteFill>
  );
};
