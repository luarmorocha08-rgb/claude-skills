import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, digita } from "../base";
import { CardCTA, pisca } from "../ui";

/**
 * S · "me segue e comenta mod que eu te mando."
 * O cartão de chamada, com a foto do Instagram do Kaio em pixel: em "segue" o botão vira "Seguindo",
 * em "comenta" a caixa acende verde e digita MOD.
 */
const T = cena("j2");
const SEGUE = T.quando("j2", "segue") + 2;
const COMENTA = T.quando("j2", "comenta") - 2;
const DIGITA = T.quando("j2", "mod") - 1;

export const CenaS: React.FC = () => {
  const f = useCurrentFrame();
  const texto = digita("MOD", f, DIGITA, 6);
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + f * 0.0006})`, transformOrigin: "50% 50%" }}>
      <CardCTA
        seguindo={f >= SEGUE}
        comentario={texto}
        foco={f >= COMENTA}
        cursor={f >= COMENTA && (pisca(f) || texto.length < 3)}
        avatar="perfil/kaio_pixel.png"
        rodape="Te mando todos os mods na DM"
      />
    </AbsoluteFill>
  );
};
