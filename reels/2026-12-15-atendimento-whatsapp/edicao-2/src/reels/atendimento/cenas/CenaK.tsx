import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** K · "Agenda, avisa que quem confirma é você," — a agenda com 8h30 marcado e "você confirma" */
const T = cena("f1");
export const CenaK: React.FC = () => {
  const f = useCurrentFrame();
  const fA = T.quando("f1", "Agenda");
  const fV = T.quando("f1", "você");
  const horas = ["07:30", "08:00", "08:30", "09:00", "09:30"];
  return (
    <AbsoluteFill>
      <Fundo2 cor="#F6EEE2" />
      <div style={{ position: "absolute", left: 110, top: 120, width: 680, background: "#FFFFFF", borderRadius: 30, boxShadow: "0 20px 50px rgba(0,0,0,0.12)", overflow: "hidden", fontFamily: FT.ui }}>
        <div style={{ background: "#1F1E1C", color: "#fff", padding: "26px 36px", fontSize: 38, fontWeight: 800 }}>Amanhã · agenda do Marcos</div>
        {horas.map((h, i) => {
          const alvo = h === "08:30";
          const k = alvo ? pula(f, fA) : 0;
          return (
            <div key={h} style={{ display: "flex", alignItems: "center", gap: 26, padding: "0 36px", height: 120, borderTop: `2px solid ${COR.borda}` }}>
              <div style={{ fontFamily: FT.mono, fontWeight: 700, fontSize: 32, color: COR.cinza, width: 110 }}>{h}</div>
              {alvo ? <div style={{ flex: 1, background: "#E8FFF4", border: "3px solid #0F8048", borderRadius: 16, padding: "14px 20px", fontSize: 32, fontWeight: 700, color: "#0F5132", transform: `scale(${k})`, transformOrigin: "0 50%" }}>Lucas · split 12 mil</div> : null}
            </div>
          );
        })}
      </div>
      <Etiqueta texto="QUEM CONFIRMA É VOCÊ" x={450} y={930} f={f} ini={fV - 4} fundo="#0F8048" tam={40} />
      <Selo />
    </AbsoluteFill>
  );
};
