import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** Q · "Comenta... ATENDIMENTO," — o card do CTA (molde M do exemplo TESTE), com a palavra sendo digitada */
const T = cena("i1");
export const CenaQ: React.FC = () => {
  const f = useCurrentFrame();
  const fP = T.quando("i1", "ATENDIMENTO");
  return (
    <AbsoluteFill style={{ background: "#FFFFFF" }}>
      <div style={{ position: "absolute", left: 0, top: 545 - (313 * 900) / 640 / 2, width: 640, height: 313, transform: `scale(${900 / 640})`, transformOrigin: "0 0" }}>
        <CardCTA2 seguindo={f >= 3} comentario={digita("ATENDIMENTO", f, fP - 6, 14)} cursor={Math.floor(f / 15) % 2 === 0} rodape="te mostro como fica no seu negócio" />
      </div>
    </AbsoluteFill>
  );
};
