import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, estala, rev } from "../base";
import { Caixote, Cidade, Duvida, Pessoa } from "../cenarios";
import { Caranguejo } from "../pixel";

/**
 * B · "e quase ninguém sabe usar ainda."
 * O caixote aberto transbordando de janelas, o caranguejo sentado em cima, e a multidão da praça
 * olhando sem entender: um "?" estoura em cima de cada cabeça.
 */
const T = cena("a3");
const DUVIDAS = T.quando("a3", "ninguém") - 2;

const GENTE = [
  { x: 70, y: 300, cabelo: "#B8B8B8", pele: "#F1C7A0", roupa: "#3E6FE0" },
  { x: 175, y: 296, cabelo: "#2A1E16", pele: "#8D5A3B", roupa: "#9B6BFF" },
  { x: 280, y: 300, cabelo: "#1B1A19", pele: "#F1C7A0", roupa: "#F2D04A" },
  { x: 40, y: 432, cabelo: "#5A3A22", pele: "#F1C7A0", roupa: "#F2D04A" },
  { x: 140, y: 436, cabelo: "#F2D04A", pele: "#F6D3B0", roupa: "#4CAF50" },
  { x: 245, y: 432, cabelo: "#2C4FA3", pele: "#6B4226", roupa: "#2A2A2D" },
  { x: 350, y: 436, cabelo: "#B5482A", pele: "#F6D3B0", roupa: "#F07AA8" },
];

/** janelinhas escuras saindo do caixote */
const Janelinha: React.FC<{ x: number; y: number; w: number; rot: number; verde?: boolean }> = ({ x, y, w, rot, verde }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 0.42, background: "#1E1E22", border: "5px solid #0E0E10", transform: `rotate(${rot}deg)`, padding: 8, boxSizing: "border-box" }}>
    <div style={{ height: 8, width: "55%", background: "#DADADA", marginBottom: 7 }} />
    <div style={{ height: 8, width: "80%", background: verde ? "#4CAF50" : "#E5534B", marginBottom: 7 }} />
    <div style={{ height: 8, width: "40%", background: "#8A8A90" }} />
  </div>
);

export const CenaB: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ transform: `scale(${1.05 - f * 0.0006})`, transformOrigin: "30% 70%" }}>
      <Cidade f={f + 74} />
      {GENTE.map((p, k) => {
        const s = estala(rev(f, DUVIDAS + k * 2.5, 6));
        return (
          <React.Fragment key={k}>
            <Pessoa x={p.x} y={p.y} cel={8} cabelo={p.cabelo} pele={p.pele} roupa={p.roupa} />
            {s > 0 ? <Duvida x={p.x} y={p.y - 122 - Math.sin(f * 0.3 + k) * 3} s={s} /> : null}
          </React.Fragment>
        );
      })}
      <Caixote x={470} y={170} l={460} versao="" progresso={1} aberto />
      <Janelinha x={500} y={170} w={190} rot={-8} verde />
      <Janelinha x={650} y={150} w={200} rot={6} />
      <Janelinha x={560} y={240} w={170} rot={3} />
      <Caranguejo x={620} y={178} cel={10} piscar={f % 40 < 3} />
      <Janelinha x={720} y={250} w={150} rot={-5} verde />
    </AbsoluteFill>
  );
};
