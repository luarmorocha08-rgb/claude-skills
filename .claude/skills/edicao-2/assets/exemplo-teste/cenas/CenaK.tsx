import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena } from "../base";
import { ListaTestes } from "./lista";

/** K · "em outro navegador e fora do lugar de teste." — marca "navegador" e "fora" na prancheta */
const T = cena("g2");
const NAV = T.quando("g2", "navegador") - 2;
const FORA = T.quando("g2", "fora") - 2;

export const CenaK: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <ListaTestes f={f} marcas={[-20, NAV, FORA]} />
    </AbsoluteFill>
  );
};
