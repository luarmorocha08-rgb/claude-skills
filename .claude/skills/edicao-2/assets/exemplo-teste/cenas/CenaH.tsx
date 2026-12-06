import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, lerp, rev, suave } from "../base";
import { Foto } from "../pecas";

/** H · "Mas se eu não acho," — a tela com o defeito, escurecida, e uma lupa passando por ela até parar na folha */
const T = cena("e1");
const ACHO = T.quando("e1", "acho");

export const CenaH: React.FC = () => {
  const f = useCurrentFrame();
  const t = suave(rev(f, 0, Math.max(8, ACHO)));
  const x = lerp(150, 520, t);
  const y = lerp(260, 700, t) + Math.sin(f / 4) * 6;
  const d = 300;
  return (
    <AbsoluteFill>
      <Foto v="bug" r={{ x: 8, y: 360, w: 374 }} style={{ filter: "brightness(0.55)" }} />
      {/* dentro da lente, a tela clara e um pouco maior */}
      <div style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: d / 2 - x * 1.25, top: d / 2 - y * 1.25, width: 900 * 1.25, height: 1090 * 1.25 }}>
          <Foto v="bug" r={{ x: 8, y: 360, w: 374 }} box={{ w: 900 * 1.25, h: 1090 * 1.25 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: x - d / 2 - 16, top: y - d / 2 - 16, width: d + 32, height: d + 32, borderRadius: d, border: "22px solid #2B2A30", boxShadow: "0 18px 40px rgba(0,0,0,0.5), inset 0 0 0 4px rgba(255,255,255,0.25)", boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: x + d * 0.36, top: y + d * 0.36, width: 46, height: 190, background: "#7A4A26", borderRadius: 18, transform: "rotate(-45deg)", transformOrigin: "50% 0", border: "5px solid #4E2E16" }} />
    </AbsoluteFill>
  );
};
