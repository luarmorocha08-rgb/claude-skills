import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, estala, quadro, rev } from "../base";
import { Mesa, Monitor } from "../cenarios";
import { Balao, Caranguejo, ENVELOPE, Sprite } from "../pixel";

/**
 * F · "conversarem entre si,"
 * Dois caranguejos, cada um no seu monitor (Prospecção, de capacete; Abordagem, de carteiro),
 * ligados por um cabo: o envelope corre pelo fio e o balão "40 leads prontos" estoura no meio.
 */
const T = cena("c2");
const BALAO = 4;
const CORRE = 8;

// o cabo: uma curva caída entre os dois monitores
const P0 = [200, 250];
const P1 = [450, 400];
const P2 = [700, 250];
const ponto = (t: number) => {
  const a = (1 - t) * (1 - t);
  const b = 2 * (1 - t) * t;
  const c = t * t;
  return [a * P0[0] + b * P1[0] + c * P2[0], a * P0[1] + b * P1[1] + c * P2[1]];
};

export const CenaF: React.FC = () => {
  const f = useCurrentFrame();
  const b = estala(rev(f, BALAO, 7));
  const t = rev(f, CORRE, T.dur - CORRE - 2);
  const [ex, ey] = ponto(t);
  return (
    <AbsoluteFill style={{ transform: `scale(${1.02 + f * 0.001})`, transformOrigin: "50% 60%" }}>
      <Mesa caneca={false} planta={false} />
      <svg width={900} height={440} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M ${P0[0]} ${P0[1]} Q ${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`} stroke="#1B1A19" strokeWidth={7} fill="none" />
      </svg>
      <Monitor x={60} y={22} l={280} titulo="Prospecção" linhas={["Achar 40 academias", "✓ Achei 40", "Avisa @Abordagem"]} />
      <Monitor x={560} y={22} l={280} titulo="Abordagem" linhas={["Escrever e-mails", "Do Prospecção:", f > CORRE + 14 ? "40 leads ✓" : "…"]} />
      {t > 0 && t < 1 ? <Sprite mapa={ENVELOPE.mapa} cores={ENVELOPE.cores} cel={6} x={ex} y={ey - 2} /> : null}
      <Caranguejo x={200} y={428} cel={10} acessorio="capacete" anda={quadro(f, 5)} />
      <Caranguejo x={700} y={428} cel={10} acessorio="carteiro" espelha anda={quadro(f + 2, 5)} />
      <Balao x={450} y={150} texto="40 leads prontos" tam={34} aparece={b} />
    </AbsoluteFill>
  );
};
