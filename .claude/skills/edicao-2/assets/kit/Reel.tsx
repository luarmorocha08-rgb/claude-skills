import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useFontes } from "./base";
import { COMPS } from "./cenas";
import { FIM } from "./dados";
import { CenaNaTela, Fundo, Sobre } from "./Quadro";
import { CENAS, tempoCena } from "./roteiro";

/**
 * O reel inteiro na edição 2: cortes secos entre as cenas; o Kaio e o chip da legenda por cima.
 * Tempos: dados.ts (alinhar.py). Áudio: public/vo (audio.py).
 */
export const DURACAO = FIM;

export const Reel: React.FC<{ voiceover?: string }> = ({ voiceover }) => {
  const frame = useCurrentFrame();
  const fontes = useFontes();
  const atual =
    CENAS.find((c) => {
      const { ini, fim } = tempoCena(c);
      return frame >= ini && frame < fim;
    }) ?? CENAS[CENAS.length - 1];
  return (
    <AbsoluteFill>
      <Fundo />
      {fontes &&
        CENAS.map((c) => {
          const { ini, dur } = tempoCena(c);
          return (
            <Sequence key={c.id} from={ini} durationInFrames={dur} name={`Cena ${c.id}`} layout="none">
              <CenaNaTela cena={c} Comp={COMPS[c.id]} />
            </Sequence>
          );
        })}
      {fontes && <Sobre cena={atual} abs={frame} />}
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}
    </AbsoluteFill>
  );
};
