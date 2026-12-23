import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { CENAS, tempoCena } from "../roteiro";
/** cada cena mostra o seu trecho do filme de bloquinhos (blocos/ferramentas/render.cjs -> public/blocos) */
export const COMPS: Record<string, React.FC> = Object.fromEntries(
  CENAS.map((c) => {
    const { ini, fim } = tempoCena(c);
    const Cena: React.FC = () => {
      const f = Math.min(fim - 1, ini + useCurrentFrame());
      return <Img src={staticFile(`blocos/${String(f).padStart(4, "0")}.jpg`)} style={{ width: "100%", height: "100%", display: "block" }} />;
    };
    return [c.id, Cena];
  })
);
