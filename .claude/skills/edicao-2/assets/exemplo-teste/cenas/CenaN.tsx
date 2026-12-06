import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, estala, lerp, rev } from "../base";

/**
 * N · "que eu te mando o checklist pra conferir antes de pagar." — o material de verdade (as páginas 1 e 2 do
 * PDF "O checklist do dono") chegando, com o selo NA SUA DM; em "pagar", o selo 10 TESTES.
 */
const T = cena("h3");
const CHECK = T.quando("h3", "checklist") - 4;
const PAGAR = T.quando("h3", "pagar") - 3;
const PW = 640;
const PH = (PW * 2246) / 1588;

export const CenaN: React.FC = () => {
  const f = useCurrentFrame();
  // a página 1 já entra no corte (o cartão nunca fica vazio); a 2 chega em "checklist"
  const k1 = estala(rev(f, 0, 10));
  const k2 = estala(rev(f, Math.max(8, CHECK), 10));
  const kSelo = estala(rev(f, 2, 9));
  const kP = estala(rev(f, PAGAR, 9));
  const pag = (src: string, k: number, x: number, y: number, giro: number) => (
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: PW,
        height: PH,
        borderRadius: 10,
        boxShadow: "0 22px 50px rgba(0,0,0,0.3)",
        transform: `translateY(${lerp(500, 0, k)}px) rotate(${lerp(giro * 3, giro, k)}deg)`,
        opacity: clamp(k * 2),
      }}
    />
  );
  return (
    <AbsoluteFill style={{ background: "#F3F0E7", transform: `scale(${1 + f * 0.0005})` }}>
      {pag("teste/guia_p2.png", k2, 210, 150, 5)}
      {pag("teste/guia_p1.png", k1, 60, 110, -4)}
      <div
        style={{
          position: "absolute",
          right: 26,
          top: 24,
          background: COR.verde,
          color: "#0B0B0B",
          fontFamily: FT.mono,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: "0.1em",
          padding: "12px 18px 10px",
          borderRadius: 10,
          boxShadow: "0 6px 16px rgba(0,0,0,0.3)",
          transform: `scale(${lerp(0.6, 1, kSelo)})`,
          opacity: clamp(kSelo * 2),
        }}
      >
        NA SUA DM
      </div>
      <div
        style={{
          position: "absolute",
          right: 40,
          bottom: 60,
          width: 230,
          height: 230,
          borderRadius: 115,
          background: "#1B1A19",
          color: "#FFFFFF",
          fontFamily: FT.jersey,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          lineHeight: 0.85,
          border: `8px solid ${COR.verde}`,
          transform: `scale(${lerp(0.2, 1, kP)}) rotate(${lerp(-30, 10, kP)}deg)`,
          opacity: clamp(kP * 3),
          boxShadow: "0 14px 34px rgba(0,0,0,0.35)",
        }}
      >
        <div style={{ fontSize: 120, color: COR.verde }}>10</div>
        <div style={{ fontSize: 50 }}>TESTES</div>
      </div>
    </AbsoluteFill>
  );
};
