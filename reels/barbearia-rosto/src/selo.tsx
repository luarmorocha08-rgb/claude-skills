import React from "react";
import { COR, FT } from "./base";
/** as cenas com números que ainda não trazem o aviso dentro da animação */
const COM_SELO = ["A", "F", "G", "I", "M", "W"];
export const SeloFora: React.FC<{ id: string }> = ({ id }) =>
  COM_SELO.includes(id) ? (
    <div style={{ position: "absolute", right: 90, top: 200, display: "flex", alignItems: "center", gap: 10, background: COR.tinta, color: "#F3F0E7", fontFamily: FT.mono, fontWeight: 700, fontSize: 22, letterSpacing: "0.12em", padding: "8px 14px 7px", borderRadius: 9 }}>
      <span style={{ width: 12, height: 12, borderRadius: 6, background: COR.ouro }} />SIMULAÇÃO
    </div>
  ) : null;
