import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** C · "Ele já tinha comprado do seu concorrente." — a resposta das 08:02 e o "já fechei", com o ✕ */
const T = cena("b1");
export const CenaC: React.FC = () => {
  const f = useCurrentFrame();
  const fC = T.quando("b1", "concorrente");
  return (
    <AbsoluteFill>
      <Fundo2 cor="#FFE9C7" />
      <Conversa f={f} nome="Lucas" status="online" inicial="L" corAv="#3A7BD5" x={90} y={110} w={720} h={800} tam={32}
        msgs={[
          { lado: "in", texto: "Oi? Tá muito calor aqui...", hora: "22:58", ini: -30 },
          { lado: "out", texto: "Bom dia, Lucas! Consigo sim, que horas fica bom?", hora: "08:02", ini: -8 },
          { lado: "in", texto: "Ah, já fechei com outra empresa ontem. Obrigado!", hora: "08:03", ini: T.quando("b1", "comprado") - 4 },
        ]} />
      <Marca ok={false} x={760} y={900} d={170} f={f} ini={fC - 2} />
      <Selo />
    </AbsoluteFill>
  );
};
