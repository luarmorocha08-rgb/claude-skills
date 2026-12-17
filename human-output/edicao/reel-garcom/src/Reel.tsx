import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { useFontes } from "./base";
import { CENAS } from "./dados";
import { CenaNaTela, Fundo, Sobre } from "./Quadro";

/** o reel inteiro na edição 2: cortes secos entre as cenas; o Raul e o chip por cima. O áudio entra no mix (mix.py). */
export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const fontes = useFontes();
  const atual = CENAS.find((c) => frame >= c.ini && frame < c.fim) ?? CENAS[CENAS.length - 1];
  return (
    <AbsoluteFill>
      <Fundo />
      {fontes &&
        CENAS.map((c) => (
          <Sequence key={c.id} from={c.ini} durationInFrames={c.fim - c.ini} name={`Cena ${c.id}`} layout="none">
            <CenaNaTela cena={c} />
          </Sequence>
        ))}
      {fontes && <Sobre cena={atual} abs={frame} />}
    </AbsoluteFill>
  );
};
