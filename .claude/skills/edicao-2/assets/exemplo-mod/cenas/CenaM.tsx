import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, digita } from "../base";
import { InicioClaude, pisca } from "../ui";

/**
 * M · "Dá pra criar um mod"
 * A tela inicial do Claude ("Boa tarde, Kaio") com o pedido do mod sendo digitado.
 */
const T = cena("g1");
const PEDIDO = "Sempre use o modelo mais barato que dê conta da tarefa";

export const CenaM: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + f * 0.002})`, transformOrigin: "50% 60%" }}>
      <InicioClaude texto={digita(PEDIDO, f, 0, T.dur)} cursor={pisca(f) || f > 2} />
    </AbsoluteFill>
  );
};
