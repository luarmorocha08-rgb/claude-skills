import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FT, cena, clamp, estala, lerp, rev } from "../base";
import { Destaque, Foto, centra, entre, ret } from "../pecas";

/**
 * C · "Caixa fechado no meio do dia," — zoom na folha CAIXA FECHADO; em "meio" entra o relógio
 * (sexta, 15h02: o horário em que a página foi aberta) com o sol: o dia ainda está aberto.
 */
const T = cena("b1");
const FECHADO = T.quando("b1", "fechado") - 3;
const MEIO = Math.max(FECHADO + 6, T.quando("b1", "meio") - 9);
const FOLHA = ret("bug", ".folha");

export const CenaC: React.FC = () => {
  const f = useCurrentFrame();
  const r = entre({ x: 8, y: 360, w: 374 }, centra(FOLHA, 330), rev(f, 0, 12));
  const k = estala(rev(f, MEIO, 9));
  return (
    <AbsoluteFill>
      <Foto v="bug" r={r}>
        <Destaque r={r} c={FOLHA} f={f} ini={FECHADO} folga={4} />
      </Foto>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 60,
          transform: `translateX(-50%) translateY(${lerp(-60, 0, k)}px) scale(${lerp(0.6, 1, k)})`,
          opacity: clamp(k * 2),
          background: "#FFFDF7",
          border: "5px solid #1B1A19",
          borderRadius: 26,
          boxShadow: "6px 6px 0 #1B1A19",
          padding: "16px 34px 14px",
          display: "flex",
          alignItems: "center",
          gap: 24,
        }}
      >
        <div style={{ width: 86, height: 86, borderRadius: 43, background: "#F2C14E", boxShadow: "0 0 0 10px rgba(242,193,78,0.35)" }} />
        <div>
          <div style={{ fontFamily: FT.jersey, fontSize: 108, lineHeight: 0.85, color: "#1B1A19" }}>15:02</div>
          <div style={{ fontFamily: FT.mono, fontWeight: 700, fontSize: 24, letterSpacing: "0.1em", color: "#0F8048", whiteSpace: "nowrap" }}>SEXTA · DIA ABERTO</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
