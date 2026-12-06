import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, lerp, rev } from "../base";
import { Tijolos } from "../cenarios";
import { MALETA, Moeda, NOTA, Sprite } from "../pixel";

/**
 * L · "pra você nunca mais jogar dinheiro fora."
 * Parede de tijolos azul: a maleta lá em cima vai soltando notas e moedas, que caem DENTRO do
 * cofrinho (em vez de irem embora); o cofrinho dá um pulinho a cada uma.
 */
const T = cena("f2");
/** as notas e moedas caem uma a cada 6 frames, até perto do fim da cena */
const QUEDAS = Array.from({ length: Math.floor((T.dur - 12) / 6) }, (_, k) => 3 + k * 6);

const COFRINHO = {
  mapa: [
    "......kkkk........",
    "...pppppppppp..ee.",
    "..ppppppppppppepp.",
    ".pppppppppppppppp.",
    "ppppppppppppppopss",
    "ppppppppppppppppss",
    "pppppppppppppppp..",
    ".pppppppppppppppp.",
    "..dd..dd...dd..dd.",
    "..dd..dd...dd..dd.",
  ],
  cores: { p: "#F4A3B6", e: "#E07A95", o: "#1B1A19", s: "#E07A95", k: "#6B3A4A", d: "#E07A95" },
};

export const CenaL: React.FC = () => {
  const f = useCurrentFrame();
  const ultimo = QUEDAS.filter((q) => f >= q + 10).pop();
  const amassa = ultimo !== undefined && f - (ultimo + 10) < 5 ? 0.9 + 0.1 * ((f - (ultimo + 10)) / 5) : 1;
  return (
    <AbsoluteFill>
      <Tijolos />
      {/* a maleta aberta lá em cima, balançando */}
      <Sprite mapa={MALETA.mapa} cores={MALETA.cores} cel={13} x={440} y={150} rot={-14 + Math.sin(f * 0.3) * 4} />
      {QUEDAS.map((q, k) => {
        const t = rev(f, q, 10);
        if (t <= 0 || t >= 1) return null;
        const x = lerp(445 + (k % 2 ? 26 : -18), 436, t);
        const y = lerp(170, 300, t * t);
        return k % 3 === 1 ? <Moeda key={k} x={x} y={y} cel={7} frente /> : <Sprite key={k} mapa={NOTA.mapa} cores={NOTA.cores} cel={6} x={x} y={y} rot={k * 23 + f * 6} />;
      })}
      <Sprite mapa={COFRINHO.mapa} cores={COFRINHO.cores} cel={13} x={450} y={414} style={{ transform: `scaleY(${amassa})`, transformOrigin: "50% 100%" }} />
      {/* moedas guardadas ao lado */}
      {[0, 1, 2, 3, 4].map((k) => (k < Math.floor(f / 10) ? <Moeda key={k} x={680} y={414 - k * 10} cel={6} /> : null))}
      {[0, 1, 2].map((k) => (k < Math.floor(f / 16) ? <Moeda key={`b${k}`} x={740} y={414 - k * 10} cel={6} /> : null))}
    </AbsoluteFill>
  );
};
