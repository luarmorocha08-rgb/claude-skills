import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, clamp, estala, lerp, quadro, rev } from "../base";
import { Caixote, Cidade } from "../cenarios";
import { Caranguejo, Px, Q } from "../pixel";

/**
 * A · "O Claude acabou de ganhar / a maior atualização da história,"
 * Praça à noite: o caixote da versão nova cai do céu, o caranguejo chega andando e pula no impacto;
 * a barra de download enche em "maior" e brilha em "história".
 */
const T = cena("a1", "a2");
const CAI = 4;
const POUSA = CAI + 9;
const ENCHE = T.quando("a2", "maior") - 2;
const CHEIO = T.quando("a2", "história") + 4;

export const CenaA: React.FC = () => {
  const f = useCurrentFrame();
  const queda = clamp((f - CAI) / (POUSA - CAI));
  const cy = lerp(-300, 156, queda * queda);
  const tremor = f >= POUSA && f < POUSA + 6 ? (f % 2 ? 4 : -4) : 0;
  const anda = clamp(f / 22);
  const kx = lerp(-80, 250, anda);
  const pulo = f >= POUSA && f < POUSA + 10 ? Math.sin(((f - POUSA) / 10) * Math.PI) * 34 : 0;
  const progresso = rev(f, ENCHE, CHEIO - ENCHE);
  const brilho = f >= CHEIO ? estala(rev(f, CHEIO, 8)) : 0;
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + f * 0.0007}) translateY(${tremor}px)`, transformOrigin: "50% 80%" }}>
      <Cidade f={f} />
      {/* sombra que cresce antes do caixote tocar o chão */}
      <div style={{ position: "absolute", left: 500, top: 388, width: 400 * (0.4 + 0.6 * queda), height: 18, marginLeft: 200 * (1 - (0.4 + 0.6 * queda)), background: "rgba(0,0,0,0.25)", borderRadius: "50%" }} />
      <Caixote x={445} y={cy} l={400} versao="v2.1.287" progresso={progresso} />
      {/* poeira do impacto */}
      {f >= POUSA && f < POUSA + 12
        ? [0, 1, 2, 3].map((k) => {
            const t = (f - POUSA) / 12;
            return (
              <Px key={k} w={3} h={3} cel={7} x={k < 2 ? 470 - t * 60 - k * 30 : 900 + t * 40 + (k - 2) * 26} y={380 - t * 30 - k * 4} style={{ opacity: 1 - t }}>
                <Q x={0} y={0} w={3} h={3} c="#B8C6DC" />
              </Px>
            );
          })
        : null}
      {/* brilho quando termina de baixar */}
      {brilho > 0
        ? [
            [470, 150],
            [890, 140],
            [900, 300],
            [500, 330],
          ].map(([sx, sy], k) => (
            <Px key={k} w={5} h={5} cel={6} x={sx} y={sy} style={{ transform: `scale(${brilho})`, opacity: 1 - rev(f, CHEIO + 10, 10) }}>
              <Q x={2} y={0} w={1} h={5} c="#FFF4C2" />
              <Q x={0} y={2} w={5} h={1} c="#FFF4C2" />
            </Px>
          ))
        : null}
      <Caranguejo x={kx} y={418 - pulo} cel={11} anda={anda < 1 ? quadro(f, 4) : 0} piscar={f > 50 && f < 54} />
    </AbsoluteFill>
  );
};
