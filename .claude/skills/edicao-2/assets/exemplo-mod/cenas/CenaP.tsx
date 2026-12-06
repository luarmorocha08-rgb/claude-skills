import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FT, cena, estala, lerp, rev, suave } from "../base";
import { CARTUCHOS, Caranguejo, Cartucho, Px, Q } from "../pixel";
import { Entrada, JanelaClaude, MsgClaude, MsgVoce } from "../ui";

/**
 * P · "E a terceira é personalizar a cara do Claude."
 * Fundo lilás com o cartucho 3 (VISUAL) e o caranguejo; em "personalizar", corte para a janela do
 * Claude: o caranguejo passa o rolo de tinta roxo e, atrás dele, a janela vira tema escuro com HUD
 * de videogame (corações e placar).
 */
const T = cena("h1");
const PINTA = T.quando("h1", "personalizar") - 2;
const FIM_PINTA = T.quando("h1", "cara") + 6;

const CORACAO = [".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."];

/** a barra de "jogo" que o mod pôs no chat */
export const Hud: React.FC<{ placar: number }> = ({ placar }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#111110", border: "2px solid #33322F", borderRadius: 12, padding: "12px 18px", marginBottom: 18 }}>
    <div style={{ display: "flex", gap: 6 }}>
      {Array.from({ length: 8 }, (_, k) => (
        <Px key={k} w={7} h={6} cel={4} style={{ position: "relative" }}>
          {CORACAO.map((l, y) => l.split("").map((ch, x) => (ch === "r" ? <Q key={`${x}-${y}`} x={x} y={y} c={k < 6 ? "#E5534B" : "#4A2A2A"} /> : null)))}
        </Px>
      ))}
    </div>
    <div style={{ flex: 1 }} />
    <div style={{ fontFamily: FT.jersey, fontSize: 52, color: "#5CF0A0", lineHeight: 0.8 }}>{placar}</div>
  </div>
);

const Conversa: React.FC<{ escuro?: boolean }> = ({ escuro }) => (
  <>
    <MsgVoce escuro={escuro} tam={21}>
      Escreve um e-mail curto pra cada academia
    </MsgVoce>
    <MsgClaude escuro={escuro} tam={24} style={{ marginBottom: 12 }}>
      Pronto. 40 e-mails rascunhados.
    </MsgClaude>
  </>
);

export const CenaP: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= PINTA) {
    const p = suave(rev(f, PINTA, FIM_PINTA - PINTA));
    const corte = lerp(-60, 960, p);
    return (
      <AbsoluteFill style={{ background: "#E9E2FB" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1060, height: 540, transform: "scale(0.849)", transformOrigin: "0 0" }}>
          <JanelaClaude titulo="Academias SP" x={24} y={16} w={1012} h={508} entrada={<Entrada />}>
            <Conversa />
          </JanelaClaude>
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${Math.max(0, 1060 - corte / 0.849)}px 0 0)` }}>
            <JanelaClaude titulo="Academias SP" x={24} y={16} w={1012} h={508} escuro entrada={<Entrada escuro />}>
              <Conversa escuro />
              <Hud placar={25} />
            </JanelaClaude>
          </div>
        </div>
        {/* o rolo de tinta e quem pinta */}
        {p < 1 ? (
          <>
            <div style={{ position: "absolute", left: corte - 18, top: 0, width: 36, height: 440, background: "#7C4DDB", boxShadow: "0 0 0 4px #4C2A9A" }} />
            <Caranguejo x={corte + 50} y={420} cel={8} acessorio="bone" anda={Math.floor(f / 3) % 2} />
          </>
        ) : (
          <Caranguejo x={820} y={420} cel={8} feliz />
        )}
      </AbsoluteFill>
    );
  }
  const s = estala(rev(f, 0, 8));
  return (
    <AbsoluteFill style={{ background: "#E9E2FB" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, bottom: 0, background: "#D6CBF5" }} />
      <Cartucho def={CARTUCHOS[2]} x={470} y={70} l={210} style={{ transform: `scale(${s}) rotate(${Math.sin(f * 0.15) * 3}deg)`, transformOrigin: "50% 100%" }} />
      <Caranguejo x={300} y={372} cel={11} acessorio="bone" anda={Math.floor(f / 5) % 2} />
    </AbsoluteFill>
  );
};
