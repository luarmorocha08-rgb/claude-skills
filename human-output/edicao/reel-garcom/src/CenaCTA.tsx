import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { COR, FT, digita } from "./base";
import { DefCena, PALAVRAS } from "./dados";

/**
 * Y · "Comenta 3D que eu te mostro como fica no cardápio do seu restaurante."
 * O card do CTA do kit (CardCTA): 1 Seguir, com a foto do Raul em pixel; 2 Comenta, digitando 3D.
 * O botão vira "Seguindo" logo no começo; a caixa acende em "Comenta" e digita em "3D".
 */
const quando = (w: string, depois = 0) => PALAVRAS.find((p, k) => k >= depois && p.w.toLowerCase().startsWith(w.toLowerCase()))!.at;
const IDX = PALAVRAS.findIndex((p) => p.w === "Comenta");

const Bolinha: React.FC<{ n: string }> = ({ n }) => (
  <div style={{ width: 40, height: 40, borderRadius: 20, background: COR.coral, color: "#fff", fontFamily: FT.ui, fontWeight: 700, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n}</div>
);
const pisca = (f: number) => Math.floor(f / 15) % 2 === 0;

export const CenaCTA: React.FC<{ cena: DefCena }> = ({ cena }) => {
  const f = useCurrentFrame();
  const SEGUE = 10;
  const COMENTA = quando("Comenta", IDX) - cena.ini - 2;
  const DIGITA = quando("3D", IDX) - cena.ini - 1;
  const texto = digita("3D", f, DIGITA, 5);
  const seguindo = f >= SEGUE;
  const foco = f >= COMENTA;
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + f * 0.0006})`, transformOrigin: "50% 50%" }}>
      <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", fontFamily: FT.ui, padding: "56px 56px 36px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Bolinha n="1" />
          <div style={{ width: 132, height: 132, borderRadius: 66, overflow: "hidden", border: "4px solid #FFFFFF", boxShadow: `0 0 0 4px ${COR.verde}`, flexShrink: 0 }}>
            <Img src={staticFile("perfil/raul_pixel.png")} style={{ width: "100%", height: "100%", imageRendering: "pixelated", display: "block" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: COR.tinta, lineHeight: 1.05 }}>Seguir</div>
            <div style={{ fontSize: 23, color: COR.cinza }}>@ramosraul.ia</div>
          </div>
          <div style={{ background: seguindo ? "#EFEFEF" : "#0095F6", color: seguindo ? COR.tinta : "#FFFFFF", borderRadius: 12, padding: "14px 30px", fontSize: 24, fontWeight: 700 }}>
            {seguindo ? "Seguindo" : "Seguir"}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 34 }}>
          <Bolinha n="2" />
          <div style={{ fontSize: 40, fontWeight: 800, color: COR.tinta }}>Comenta</div>
          <div style={{ flex: 1, border: `3px solid ${foco ? COR.verdeTexto : "#DBDBDB"}`, borderRadius: 14, padding: "12px 20px", fontSize: texto ? 40 : 24, fontWeight: texto ? 800 : 400, color: texto ? COR.tinta : COR.cinzaClaro, height: 76, display: "flex", alignItems: "center" }}>
            {texto || "Adicione um comentário…"}
            {foco && (pisca(f) || texto.length < 2) ? <span style={{ display: "inline-block", width: 2, height: 38, background: COR.tinta, marginLeft: 2 }} /> : null}
          </div>
        </div>
        <div style={{ marginTop: 28, textAlign: "center", fontSize: 22, color: COR.cinza, fontWeight: 600 }}>➤ Te mostro como fica o cardápio do seu restaurante</div>
      </div>
    </AbsoluteFill>
  );
};
