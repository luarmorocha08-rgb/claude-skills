import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** H · "Ela responde na hora," — a mensagem chega e a resposta vem em segundos */
const T = cena("e1");
export const CenaH: React.FC = () => {
  const f = useCurrentFrame();
  const fH = T.quando("e1", "hora");
  return (
    <AbsoluteFill>
      <Fundo2 cor="#0E2A2A" />
      <Conversa f={f} nome="Marcos Refrigeração" status="online" x={90} y={90} w={720} h={820} tam={31}
        msgs={[
          { lado: "out", texto: "Boa noite! O ar aqui de casa parou. Vocês conseguem vir amanhã cedo?", hora: "22:47", ini: -8 },
          { lado: "in", tag: "ASSISTENTE VIRTUAL", texto: "Oi, Lucas! Consigo te ajudar agora mesmo.", hora: "22:47", ini: fH - 4 },
        ]}
        extra={<Digitando f={f} ini={4} fim={fH - 4} />} />
      <Etiqueta texto="RESPONDEU EM 3 S" x={450} y={990} f={f} ini={fH} fundo="#0F8048" tam={40} />
      <Selo />
    </AbsoluteFill>
  );
};
