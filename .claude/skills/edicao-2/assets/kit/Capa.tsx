import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { COR, useFontes } from "./base";
import { COMPS } from "./cenas";
import { ChipTexto, Fundo, Moldura, PainelBaixo } from "./Quadro";
import { CENAS } from "./roteiro";

/**
 * A capa do reel no mesmo visual do vídeo: o cartão de uma cena (congelada num frame), dois chips de
 * título e o rosto embaixo. O feed mostra só de y 285 a 1635: o que importa fica nessa faixa.
 *
 *   cena / frame  qual cena vai no cartão e em que frame DELA congelar
 *   linhas        os chips (o segundo sai em verde)
 *   rosto         frame do reel cuja gravação aparece embaixo (escolha um com o rosto bem)
 */
const CAPA = { cena: "A", frame: 20, linhas: ["TÍTULO DA CAPA", "SUBTÍTULO EM VERDE"], rosto: 60 };

export const Capa: React.FC = () => {
  const fontes = useFontes();
  if (!fontes) return null;
  const C = COMPS[CAPA.cena];
  const cena = CENAS.find((c) => c.id === CAPA.cena) ?? CENAS[0];
  return (
    <AbsoluteFill>
      <Fundo />
      <PainelBaixo cena={cena} abs={CAPA.rosto} topo={1000} />
      <Moldura m="cartao" rect={{ x: 90, y: 300, w: 900, h: 440 }}>
        {/* a cena "começa" CAPA.frame quadros antes: a capa a mostra naquele quadro. (O <Freeze> não
            serve aqui: numa imagem parada o Remotion limita o quadro à duração dela, 1 quadro.) */}
        <Sequence from={-CAPA.frame} layout="none">
          <C />
        </Sequence>
      </Moldura>
      <ChipTexto texto={CAPA.linhas[0]} y={828} tam={58} />
      <ChipTexto texto={CAPA.linhas[1]} y={936} tam={46} fundo={COR.verdeTexto} />
    </AbsoluteFill>
  );
};
