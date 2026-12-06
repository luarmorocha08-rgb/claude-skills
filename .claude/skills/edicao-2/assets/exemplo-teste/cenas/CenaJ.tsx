import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena } from "../base";
import { ListaTestes } from "./lista";

/** J · "Agora, antes de entregar, eu abro no celular," — a prancheta entra; "no celular" marca em "celular" */
const T = cena("g1");
const CEL = T.quando("g1", "celular") - 2;

export const CenaJ: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <ListaTestes f={f} marcas={[CEL, Infinity, Infinity]} entra />
    </AbsoluteFill>
  );
};
