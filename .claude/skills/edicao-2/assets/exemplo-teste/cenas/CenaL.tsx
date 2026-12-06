import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, estala, lerp, rev } from "../base";

/** L · "Vai contratar um sistema pro seu negócio?" — letreiros de pequenos negócios acendendo e o "?" em "negócio" */
const T = cena("h1");
const ESC = 1.05;
const LOJAS = ["BARBEARIA", "SALÃO", "OFICINA", "PET SHOP", "AÇAÍ", "ESTÉTICA"];

export const CenaL: React.FC = () => {
  const f = useCurrentFrame();
  const kQ = estala(rev(f, T.quando("h1", "negócio") - 2, 9));
  return (
    <AbsoluteFill style={{ background: "#F3F0E7" }}>
      {/* feita para o cartão baixo (900 x 440): ampliada e centralizada na tela cheia */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 900, height: 440, transform: `translate(${450 - 450 * ESC}px, ${545 - 214 * ESC}px) scale(${ESC})`, transformOrigin: "0 0" }}>
      {LOJAS.map((nome, i) => {
        const col = i % 3;
        const lin = Math.floor(i / 3);
        const k = estala(rev(f, 1 + i * 3, 8));
        return (
          <div
            key={nome}
            style={{
              position: "absolute",
              left: 40 + col * 236,
              top: 54 + lin * 180,
              width: 216,
              height: 140,
              background: "#0B0B0B",
              borderRadius: 14,
              border: "4px solid #2A2A2A",
              boxShadow: "0 10px 24px rgba(0,0,0,0.25)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              transform: `translateY(${lerp(-40, 0, k)}px) scale(${lerp(0.7, 1, k)})`,
              opacity: clamp(k * 2),
            }}
          >
            <div style={{ width: 150, height: 10, background: "repeating-linear-gradient(90deg, #F3F0E7 0 12px, #0B0B0B 12px 24px)", borderRadius: 3, marginBottom: 14 }} />
            <div style={{ fontFamily: FT.jersey, fontSize: nome.length > 8 ? 44 : 52, color: "#F3F0E7", letterSpacing: "0.04em", lineHeight: 1 }}>{nome}</div>
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 790,
          top: 220,
          width: 140,
          height: 140,
          marginLeft: -70,
          marginTop: -70,
          borderRadius: 70,
          background: COR.verde,
          color: "#0B0B0B",
          fontFamily: FT.jersey,
          fontSize: 120,
          lineHeight: "150px",
          textAlign: "center",
          transform: `scale(${lerp(0.2, 1, kQ)}) rotate(${lerp(-30, 8, kQ)}deg)`,
          opacity: clamp(kQ * 3),
          boxShadow: "0 12px 30px rgba(0,0,0,0.3)",
        }}
      >
        ?
      </div>
      </div>
    </AbsoluteFill>
  );
};
