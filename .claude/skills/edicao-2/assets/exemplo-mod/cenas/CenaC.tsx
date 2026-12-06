import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, estala, lerp, rev } from "../base";
import { ACESSORIOS, Caranguejo, Estrela, Sprite } from "../pixel";

/**
 * C · "Se chama mods."
 * Fundo branco, o caranguejo num morrinho de areia ao lado do logo do Claude; o fone cai na cabeça
 * dele e o título "Mods" estala em cima do logo.
 */
const T = cena("b1");
const FONE = T.quando("b1", "chama");
const POUSA = FONE + 7;
const TITULO = T.quando("b1", "mods") - 2;

export const CenaC: React.FC = () => {
  const f = useCurrentFrame();
  const cai = rev(f, FONE, POUSA - FONE);
  const t = estala(rev(f, TITULO, 7));
  const fone = ACESSORIOS.fone;
  return (
    <AbsoluteFill style={{ background: "#FFFFFF" }}>
      {/* morrinho de areia */}
      <div style={{ position: "absolute", left: -120, top: 330, width: 640, height: 300, borderRadius: "50%", background: "#E9D3A7" }} />
      <Caranguejo x={190} y={348} cel={13} acessorio={f >= POUSA ? "fone" : "nenhum"} feliz={f >= POUSA} />
      {f < POUSA ? <Sprite mapa={fone.mapa} cores={fone.cores} cel={13} x={190} y={lerp(-40, 348 - 5 * 13, cai * cai)} /> : null}
      <div style={{ position: "absolute", left: 470, top: 120, transformOrigin: "0% 100%", transform: `scale(${t})`, opacity: t > 0 ? 1 : 0, fontFamily: FT.ui, fontWeight: 800, fontSize: 116, color: COR.tinta, letterSpacing: -3 }}>
        Mods
      </div>
      <div style={{ position: "absolute", left: 480, top: 268, display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ position: "relative", width: 40, height: 40 }}>
          <Estrela x={20} y={20} tam={38} />
        </div>
        <div style={{ fontFamily: FT.serif, fontSize: 44, color: COR.tinta }}>Claude</div>
      </div>
    </AbsoluteFill>
  );
};
