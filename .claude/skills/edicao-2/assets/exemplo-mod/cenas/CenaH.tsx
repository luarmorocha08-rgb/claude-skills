import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, rev } from "../base";
import { Caranguejo, PICARETA, Sprite } from "../pixel";
import { Planilha } from "../ui";

/**
 * H · "Um faz a prospecção,"
 * A planilha "leads" se enchendo linha por linha, e o caranguejo de capacete cavando no canto.
 */
const T = cena("d1");

export const LEADS = [
  ["Ferro Forte", "Vila Mariana", "Marcos", "só telefone"],
  ["Box Barra Funda", "Barra Funda", "Dani", "só telefone"],
  ["Studio Pilates Lapa", "Lapa", "Júlia", "WhatsApp"],
  ["Academia Titã", "Mooca", "Rafa", "na recepção"],
  ["CT Muay Thai Sul", "Saúde", "Bruno", "só telefone"],
  ["Cross Pinheiros", "Pinheiros", "Léo", "só telefone"],
];

export const CenaH: React.FC = () => {
  const f = useCurrentFrame();
  const visiveis = Math.floor(rev(f, 1, T.dur - 6) * LEADS.length);
  const golpe = Math.floor(f / 4) % 2;
  return (
    <AbsoluteFill style={{ transform: `scale(${1.02 + f * 0.0012})`, transformOrigin: "30% 40%" }}>
      <Planilha linhas={LEADS} visiveis={visiveis} />
      <Caranguejo x={790} y={420} cel={9} acessorio="capacete" />
      <Sprite mapa={PICARETA.mapa} cores={PICARETA.cores} cel={8} x={712} y={392} rot={golpe ? -35 : 5} espelha />
    </AbsoluteFill>
  );
};
