import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena } from "../base";
import { Foto, Rec, entre } from "../pecas";

/** A · "Fui gravar o painel da barbearia pro vídeo," — o painel limpo no visor, gravando (REC) */
const T = cena("a1");

export const CenaA: React.FC = () => {
  const f = useCurrentFrame();
  const r = entre({ x: 0, y: 0, w: 390 }, { x: 14, y: 12, w: 362 }, f / Math.max(1, T.dur));
  return (
    <AbsoluteFill>
      <Foto v="limpo" r={r}>
        <Rec f={f} embaixo />
      </Foto>
    </AbsoluteFill>
  );
};
