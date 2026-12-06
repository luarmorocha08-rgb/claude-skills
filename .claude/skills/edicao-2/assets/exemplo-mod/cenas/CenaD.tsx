import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, estala, lerp, quadro, rev, sai } from "../base";
import { Estante, Sala } from "../cenarios";
import { CARTUCHOS, Caranguejo, Cartucho, Console, Sprite } from "../pixel";

/**
 * D · "E essas são as três melhores formas de usar."
 * A estante na sala: os três cartuchos entram um em cada palavra ("três", "melhores", "formas") e a
 * coroa cai em cima do do meio. Em "usar", corte para o console: o cartucho 1 desce e encaixa.
 */
const T = cena("b2");
const ENTRAM = [T.quando("b2", "três") - 3, T.quando("b2", "melhores") - 3, T.quando("b2", "formas") - 3];
const COROA = T.quando("b2", "melhores") + 2;
const CONSOLE = T.quando("b2", "usar") - 4;
const ENCAIXA = CONSOLE + 9;

export const COROA_MAPA = { mapa: ["y....y....y", "yy..yyy..yy", "yyy.yyy.yyy", "yyyyyyyyyyy", "yrryybyyrry", "yyyyyyyyyyy", "ooooooooooo"], cores: { y: "#F2C230", o: "#C98E12", r: "#D23B3B", b: "#3E6FE0" } };

export const CenaD: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= CONSOLE) {
    const g = f - CONSOLE;
    const desce = sai(rev(g, 0, ENCAIXA - CONSOLE));
    return (
      <AbsoluteFill>
        <Sala />
        <Cartucho def={CARTUCHOS[0]} x={390} y={lerp(-170, 168, desce)} l={120} />
        <Console x={450} y={400} l={330} luz={f >= ENCAIXA} />
        <Caranguejo x={700} y={360 - (f >= ENCAIXA ? Math.abs(Math.sin((f - ENCAIXA) * 0.35)) * 22 : 0)} cel={9} acessorio="fone" feliz={f >= ENCAIXA} />
      </AbsoluteFill>
    );
  }
  const coroa = estala(rev(f, COROA, 7));
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + f * 0.0008})`, transformOrigin: "50% 60%" }}>
      <Sala />
      <Estante x={222} y={150} w={456} h={240} tabuas={0} />
      {CARTUCHOS.slice(0, 3).map((c, k) => {
        const s = estala(rev(f, ENTRAM[k], 7));
        return s > 0 ? <Cartucho key={c.n} def={c} x={262 + k * 132} y={226} l={110} style={{ transform: `scale(${s})`, transformOrigin: "50% 100%" }} /> : null;
      })}
      {coroa > 0 ? <Sprite mapa={COROA_MAPA.mapa} cores={COROA_MAPA.cores} cel={8} x={450} y={lerp(70, 148, coroa)} style={{ opacity: Math.min(1, coroa * 2) }} /> : null}
      <Caranguejo x={150} y={398} cel={8} anda={quadro(f, 5)} />
    </AbsoluteFill>
  );
};
