import React from "react";
import { COR, FT, clamp, estala, lerp, rev } from "../base";

/**
 * A prancheta "ANTES DE ENTREGAR" das cenas J e K: três testes, cada um marca ✓ no frame dado
 * (`marcas[i]`, frame da cena; negativo = já marcado; Infinity = ainda não).
 */
const ITENS = [
  { t: "NO CELULAR", icone: "cel" },
  { t: "EM OUTRO NAVEGADOR", icone: "nav" },
  { t: "FORA DO LUGAR DE TESTE", icone: "arq" },
];

const Icone: React.FC<{ tipo: string }> = ({ tipo }) => {
  if (tipo === "cel")
    return (
      <div style={{ width: 58, height: 98, borderRadius: 14, background: "#1B1A19", padding: 7, boxSizing: "border-box" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 8, background: "#5CF0A0" }} />
      </div>
    );
  if (tipo === "nav")
    return (
      <div style={{ width: 104, height: 80, borderRadius: 12, border: "6px solid #1B1A19", background: "#FFFFFF", boxSizing: "border-box", overflow: "hidden" }}>
        <div style={{ height: 18, background: "#1B1A19", display: "flex", gap: 5, padding: "4px 6px", boxSizing: "border-box" }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
            <span key={c} style={{ width: 9, height: 9, borderRadius: 5, background: c }} />
          ))}
        </div>
      </div>
    );
  return (
    <div style={{ width: 80, height: 98, background: "#FFFFFF", border: "6px solid #1B1A19", boxSizing: "border-box", clipPath: "polygon(0 0, 68% 0, 100% 26%, 100% 100%, 0 100%)", position: "relative" }}>
      <div style={{ position: "absolute", left: 10, right: 10, top: 40, height: 6, background: "#1B1A19" }} />
      <div style={{ position: "absolute", left: 10, right: 22, top: 56, height: 6, background: "#1B1A19" }} />
    </div>
  );
};

export const ListaTestes: React.FC<{ f: number; marcas: number[]; entra?: boolean }> = ({ f, marcas, entra }) => {
  const k = entra ? estala(rev(f, 0, 9)) : 1;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#F3F0E7" }}>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 90,
          width: 760,
          height: 900,
          background: "#FFFDF7",
          border: "6px solid #1B1A19",
          borderRadius: 26,
          boxShadow: "10px 10px 0 #1B1A19",
          transform: `translateY(${lerp(120, 0, k)}px) rotate(${lerp(-4, -1, k)}deg)`,
          opacity: clamp(k * 2),
        }}
      >
        <div style={{ position: "absolute", left: 280, top: -40, width: 200, height: 70, background: "#B8BCC4", border: "6px solid #1B1A19", borderRadius: 16 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: FT.jersey, fontSize: 96, lineHeight: 1, color: "#1B1A19" }}>ANTES DE ENTREGAR</div>
        {ITENS.map((it, i) => {
          const km = estala(rev(f, marcas[i], 8));
          const feito = f >= marcas[i];
          return (
            <div key={it.t} style={{ position: "absolute", left: 46, right: 46, top: 230 + i * 210, height: 170, display: "flex", alignItems: "center", gap: 30, borderBottom: i < 2 ? "4px dashed #CFC9BA" : "none", opacity: feito ? 1 : 0.45 }}>
              <div style={{ width: 110, display: "flex", justifyContent: "center" }}>
                <Icone tipo={it.icone} />
              </div>
              <div style={{ flex: 1, fontFamily: FT.ui, fontWeight: 900, fontSize: it.t.length > 18 ? 40 : 46, color: "#1B1A19", lineHeight: 1.05 }}>{it.t}</div>
              <div style={{ width: 96, height: 96, borderRadius: 18, border: "6px solid #1B1A19", background: "#FFFFFF", position: "relative" }}>
                {feito ? (
                  <div
                    style={{
                      position: "absolute",
                      inset: -8,
                      borderRadius: 18,
                      background: "#1FB45A",
                      color: "#FFFFFF",
                      fontFamily: FT.ui,
                      fontWeight: 900,
                      fontSize: 74,
                      lineHeight: "112px",
                      textAlign: "center",
                      transform: `scale(${lerp(0.3, 1, km)})`,
                      boxShadow: `0 0 0 ${lerp(26, 0, clamp(km))}px ${COR.verde}55`,
                    }}
                  >
                    ✓
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
