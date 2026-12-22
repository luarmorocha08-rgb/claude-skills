import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { COR, useFontes } from "./base";
import { COMPS } from "./cenas";
import { ChipTexto, Fundo, Moldura } from "./Quadro";

/**
 * A capa do reel ATENDIMENTO (molde: capa do reel TESTE) no padrão de sempre (fundo claro com grade, a cena no cartão, chip escuro + chip
 * verde), sem boneco embaixo porque o vídeo é só animação: a folha CAIXA FECHADO com a moldura vermelha e o
 * relógio 15:02 (cena C). O feed mostra de y 285 a 1635.
 */
const CAPA = { cena: "E", frame: 40, sobe: 40, linhas: ["22H47 → 8H", "= VENDA PERDIDA"] };

export const Capa: React.FC = () => {
  const fontes = useFontes();
  if (!fontes) return null;
  const C = COMPS[CAPA.cena];
  return (
    <AbsoluteFill>
      <Fundo />
      <Moldura m="cheia" rect={{ x: 90, y: 300, w: 900, h: 1000 }}>
        <div style={{ position: "absolute", inset: 0, background: "#F6EEE2" }} />
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${-CAPA.sobe}px)` }}>
          <Sequence from={-CAPA.frame} layout="none">
            <C />
          </Sequence>
        </div>
      </Moldura>
      <ChipTexto texto={CAPA.linhas[0]} y={1390} tam={58} />
      <ChipTexto texto={CAPA.linhas[1]} y={1500} tam={46} fundo={COR.verdeTexto} />
    </AbsoluteFill>
  );
};
