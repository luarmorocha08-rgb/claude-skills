import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, estala, lerp, rev } from "../base";
import { Foto, Marca, centra, ret } from "../pecas";

/**
 * G · "A correção foi uma linha de código." — em cima, o CSS do painel e a linha nova sendo digitada
 * ([hidden]{display:none!important}, a correção de verdade); em "linha", o selo +1 LINHA; embaixo, a mesma
 * tela passa do defeito para o limpo (cortina da esquerda para a direita) quando a linha termina.
 */
const T = cena("d1");
const LINHA = T.quando("d1", "linha") - 2;
const NOVA = "[hidden] { display: none !important; }";
const DIG0 = 2;
const DIG = Math.max(10, Math.min(24, LINHA - DIG0 - 2));
const TROCA = Math.max(DIG0 + DIG + 2, T.quando("d1", "código") - 2);
const ANTES = [".folha-fundo  { display: flex; … }", ".fechado-info { display: flex; … }", ".form-ret     { display: flex; … }"];
const BOX = { w: 900, h: 560 };
const R = centra(ret("bug", ".folha"), 390, BOX);

export const CenaG: React.FC = () => {
  const f = useCurrentFrame();
  const kSelo = estala(rev(f, LINHA, 9));
  const cortina = clamp((f - TROCA) / 10);
  const cursor = Math.floor(f / 8) % 2 === 0 && f < TROCA + 6;
  return (
    <AbsoluteFill style={{ background: "#1E1E22" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 900, height: 530, padding: "50px 46px", boxSizing: "border-box", fontFamily: FT.mono, fontWeight: 700, fontSize: 31, lineHeight: "62px" }}>
        <div style={{ color: "#7D7A86", fontSize: 24, letterSpacing: "0.12em", marginBottom: 10 }}>PAINEL.HTML · ESTILO</div>
        {ANTES.map((l) => (
          <div key={l} style={{ color: "#C9C5D6", whiteSpace: "pre" }}>
            <span style={{ color: "#5A5765", marginRight: 22 }}> </span>
            {l}
          </div>
        ))}
        <div style={{ color: "#BFF5D3", whiteSpace: "pre", background: "rgba(92,240,160,0.13)", borderLeft: `6px solid ${COR.verde}`, marginLeft: -12, paddingLeft: 6 }}>
          <span style={{ color: COR.verde, marginRight: 22 }}>+</span>
          {digita(NOVA, f, DIG0, DIG)}
          {cursor ? <span style={{ background: "#BFF5D3", color: "#1E1E22" }}> </span> : null}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 46,
          top: 44,
          background: COR.verde,
          color: "#0B0B0B",
          fontFamily: FT.mono,
          fontWeight: 700,
          fontSize: 34,
          letterSpacing: "0.08em",
          padding: "12px 20px 10px",
          borderRadius: 10,
          transform: `scale(${lerp(0.4, 1, kSelo)}) rotate(${lerp(-12, 3, kSelo)}deg)`,
          opacity: clamp(kSelo * 2),
          boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
        }}
      >
        +1 LINHA
      </div>
      <div style={{ position: "absolute", left: 0, top: 530, width: 900, height: 560, overflow: "hidden", borderTop: "4px solid #0B0B0B" }}>
        <Foto v="bug" r={R} box={BOX} />
        <Foto v="limpo" r={{ ...R, y: R.y + 0 }} box={BOX} style={{ clipPath: `inset(0 ${100 - cortina * 100}% 0 0)` }} />
        {cortina > 0 && cortina < 1 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: cortina * 900 - 4, width: 8, background: COR.verde, boxShadow: `0 0 24px ${COR.verde}` }} /> : null}
        <Marca ok x={790} y={460} d={150} f={f} ini={TROCA + 10} />
      </div>
    </AbsoluteFill>
  );
};
