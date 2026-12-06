import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, digita } from "../base";
import { CardCTA, pisca } from "../ui";

/** M · "Comenta TESTE" — o card do CTA com TESTE sendo digitado */
const T = cena("h2");

export const CenaM: React.FC = () => {
  const f = useCurrentFrame();
  const fP = T.quando("h2", "TESTE");
  return (
    <AbsoluteFill style={{ background: "#FFFFFF" }}>
      {/* o card foi feito para o cartão baixo (900 x 440): aqui ele é montado em 640 x 313 e ampliado, no meio da tela cheia */}
      <div style={{ position: "absolute", left: 0, top: 545 - (313 * 900) / 640 / 2, width: 640, height: 313, transform: `scale(${900 / 640})`, transformOrigin: "0 0" }}>
        <CardCTA seguindo={f >= 3} comentario={digita("TESTE", f, fP - 4, 9)} foco cursor={pisca(f)} avatar="perfil/kaio_pixel.png" rodape="o checklist chega na sua DM" />
      </div>
    </AbsoluteFill>
  );
};
