import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, clamp, rnd } from "../base";
import { Destaque, Foto, Rec, entre, ret } from "../pecas";

/**
 * B · "e apareceu na tela tudo o que devia estar escondido." — a tela falha (glitch) em "apareceu" e volta
 * com o defeito: a folha CAIXA FECHADO por cima de tudo. Em "escondido", a moldura vermelha nela.
 */
const T = cena("a2");
const A = cena("a1");
const G = Math.max(2, T.quando("a2", "apareceu") - 2);
const ESC = T.quando("a2", "escondido") - 2;
const R0 = { x: 0, y: 352, w: 390 };
const R1 = { x: 8, y: 360, w: 374 };

export const CenaB: React.FC = () => {
  const f = useCurrentFrame();
  const r = entre(R0, R1, f / Math.max(1, T.dur));
  const falha = f >= G && f < G + 6;
  const v = f < G ? "limpo" : falha ? (f % 2 ? "bug" : "limpo") : "bug";
  const jx = falha ? (rnd(f * 7.3) * 2 - 1) * 46 : 0;
  const flash = clamp(1 - Math.abs(f - (G + 1)) / 3) * 0.55;
  return (
    <AbsoluteFill>
      <Foto v={v} r={r} style={{ transform: `translateX(${jx}px)` }}>
        {falha ? <Foto v="bug" r={{ ...r, x: r.x + 6 }} style={{ opacity: 0.45, mixBlendMode: "screen", filter: "hue-rotate(160deg) saturate(3)" }} /> : null}
        <Destaque r={r} c={ret("bug", ".folha")} f={f} ini={ESC} folga={4} />
        <Rec f={f} seg0={3 + Math.floor(A.dur / 30)} />
      </Foto>
      <AbsoluteFill style={{ background: "#FFFFFF", opacity: flash }} />
      {falha
        ? [0, 1, 2].map((i) => (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top: rnd(f * 3 + i) * 1000, height: 18 + rnd(f + i * 9) * 40, background: "rgba(255,255,255,0.35)", transform: `translateX(${(rnd(f + i) - 0.5) * 120}px)` }} />
          ))
        : null}
    </AbsoluteFill>
  );
};
