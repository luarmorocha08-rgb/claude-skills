import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { COR, useFontes } from "./base";
import { CENAS } from "./dados";
import { ChipTexto, CenaNaTela, Fundo, Moldura, PainelBaixo } from "./Quadro";

/** a capa no visual do vídeo: o cartão de uma cena congelada, dois chips de título e o rosto embaixo.
 *  O feed mostra de y 285 a 1635: o que importa fica nessa faixa. */
const CAPA = { cena: "M", frame: 40, linhas: ["CARDÁPIO 3D VAI TIRAR", "O EMPREGO DO GARÇOM?"], rosto: 75 };

export const Capa: React.FC = () => {
  const fontes = useFontes();
  if (!fontes) return null;
  const cena = CENAS.find((c) => c.id === CAPA.cena)!;
  const comoCartao = { ...cena, faixa: "cartao", foco: 30 };
  return (
    <AbsoluteFill>
      <Fundo />
      <PainelBaixo cena={CENAS[0]} abs={0} topo={1000} desde={CAPA.rosto} />
      <Moldura m="cartao" rect={{ x: 90, y: 300, w: 900, h: 440 }}>
        <Sequence from={-CAPA.frame} layout="none">
          <AbsoluteFill style={{ left: -90, top: -256 }}>
            <CenaNaTela cena={comoCartao} />
          </AbsoluteFill>
        </Sequence>
      </Moldura>
      <ChipTexto texto={CAPA.linhas[0]} y={828} tam={54} />
      <ChipTexto texto={CAPA.linhas[1]} y={936} tam={46} fundo={COR.verdeTexto} />
    </AbsoluteFill>
  );
};
