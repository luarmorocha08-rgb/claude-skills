import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, lerp, rev } from "../base";
import { Caranguejo, Moeda, SACO, Sprite } from "../pixel";

/**
 * O · "pra você não gastar crédito em tarefa simples."
 * A torre de moedas crescendo com o caranguejo do mod em cima (o crédito que sobra); em "tarefa",
 * corte para o recibo: cada tarefa simples saiu no Haiku, com o preço do Fable riscado ao lado.
 */
const T = cena("g3");
const RECIBO = T.quando("g3", "tarefa") - 3;

const ITENS = ["Corrigir os erros deste e-mail", "Renomear minhas 40 fotos", "Resumir as 3 respostas de hoje"];

export const CenaO: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= RECIBO) {
    const g = f - RECIBO;
    return (
      <AbsoluteFill style={{ background: "#1F5C3A" }}>
        <div
          style={{
            position: "absolute",
            left: 130,
            top: 22,
            width: 640,
            height: 400,
            background: "#FBFAF6",
            padding: "26px 34px",
            fontFamily: FT.mono,
            color: COR.tinta,
            clipPath: "polygon(0 0, 100% 0, 100% 97%, 97% 100%, 94% 97%, 91% 100%, 88% 97%, 85% 100%, 82% 97%, 79% 100%, 76% 97%, 73% 100%, 70% 97%, 67% 100%, 64% 97%, 61% 100%, 58% 97%, 55% 100%, 52% 97%, 49% 100%, 46% 97%, 43% 100%, 40% 97%, 37% 100%, 34% 97%, 31% 100%, 28% 97%, 25% 100%, 22% 97%, 19% 100%, 16% 97%, 13% 100%, 10% 97%, 7% 100%, 4% 97%, 0 100%)",
          }}
        >
          {ITENS.map((it, k) =>
            g >= k * 6 ? (
              <div key={it} style={{ marginBottom: 26 }}>
                <div style={{ fontSize: 25, fontWeight: 700 }}>{it}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 8, fontSize: 24 }}>
                  <span style={{ background: COR.tinta, color: "#fff", padding: "2px 10px", borderRadius: 4, fontSize: 19 }}>Haiku 5.5</span>
                  <span style={{ color: "#1E8A45", fontWeight: 700 }}>US$ 0,0015</span>
                  <span style={{ color: "#C0392B", textDecoration: "line-through", fontSize: 20 }}>Fable 5.1 US$ 0,15</span>
                </div>
              </div>
            ) : null
          )}
          <div style={{ borderTop: "3px dashed #C9C4B8", paddingTop: 14, fontSize: 24, fontWeight: 700, opacity: g >= 18 ? 1 : 0 }}>
            Economia: <span style={{ color: "#1E8A45" }}>99%</span>
          </div>
        </div>
      </AbsoluteFill>
    );
  }
  const altura = Math.min(16, 6 + Math.floor(f / 2.5));
  return (
    <AbsoluteFill style={{ background: "#F4E3BF" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, bottom: 0, background: "#C98B4E" }} />
      {Array.from({ length: altura }, (_, k) => (
        <Moeda key={k} x={560} y={364 - k * 12} cel={7} />
      ))}
      {/* moeda chegando em arco */}
      {(() => {
        const t = rev(f % 5, 0, 5);
        return <Moeda x={lerp(200, 560, t)} y={lerp(300, 364 - altura * 12, t) - Math.sin(t * Math.PI) * 120} cel={6} frente />;
      })()}
      <Caranguejo x={560} y={364 - altura * 12 + 2} cel={8} acessorio="bone" feliz />
      <Sprite mapa={SACO.mapa} cores={SACO.cores} cel={8} x={640} y={364 - altura * 12} />
      {/* a pilha do outro modelo, baixinha */}
      {[0, 1].map((k) => (
        <Moeda key={`o${k}`} x={300} y={364 - k * 12} cel={7} />
      ))}
    </AbsoluteFill>
  );
};
