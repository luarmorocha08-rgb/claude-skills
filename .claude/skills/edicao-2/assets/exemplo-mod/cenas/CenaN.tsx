import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, estala, lerp, quadro, rev, sai } from "../base";
import { Caranguejo } from "../pixel";

/**
 * N · "que sempre escolhe o modelo mais em conta,"
 * Palco azul: a tarefa simples no alto e quatro caranguejos de tamanhos diferentes (os modelos); o
 * mod (de boné verde) anda até o menor em "escolhe". Em "mais em conta", corte para a tabela de preço:
 * os quatro na prateleira com a etiqueta, e o Haiku ganha a medalha verde.
 */
const T = cena("g2");
const ESCOLHE = T.quando("g2", "escolhe") + 2;
const PRECO = T.quando("g2", "mais") - 3;
const MEDALHA = T.quando("g2", "conta") + 2;

const MODELOS = [
  { nome: "Fable 5.1", preco: "$50", cel: 13 },
  { nome: "Opus 5.5", preco: "$20", cel: 10 },
  { nome: "Sonnet 5.5", preco: "$10", cel: 8 },
  { nome: "Haiku 5.5", preco: "$0,50", cel: 6 },
];

export const CenaN: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= PRECO) {
    const m = estala(rev(f, MEDALHA, 7));
    return (
      <AbsoluteFill style={{ background: "#F6EEE2" }}>
        <div style={{ position: "absolute", left: 40, top: 28, fontFamily: FT.ui, fontSize: 24, fontWeight: 600, color: COR.cinza }}>Preço por milhão de tokens de saída</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 286, height: 14, background: "#B5784A" }} />
        {MODELOS.map((mo, k) => {
          const x = 130 + k * 213;
          const barato = k === 3;
          const apaga = !barato && m > 0 ? 0.42 : 1;
          return (
            <React.Fragment key={mo.nome}>
              <div style={{ opacity: apaga }}>
                <Caranguejo x={x} y={286} cel={mo.cel} cor={apaga < 1 ? "#E3A893" : COR.coral} />
              </div>
              <div
                style={{
                  position: "absolute",
                  left: x - 92,
                  top: 316,
                  width: 184,
                  background: "#FFFFFF",
                  border: `3px solid ${barato && m > 0 ? "#2FAE5E" : "#D9D2C4"}`,
                  borderRadius: 10,
                  padding: "8px 12px",
                  fontFamily: FT.ui,
                  opacity: apaga,
                }}
              >
                <div style={{ fontSize: 18, color: COR.cinza }}>{mo.nome}</div>
                <div style={{ fontSize: 34, fontWeight: 800, color: barato && m > 0 ? "#1E8A45" : COR.tinta }}>{mo.preco}</div>
              </div>
              {barato && m > 0 ? (
                <div style={{ position: "absolute", left: x - 32, top: 140, width: 64, height: 64, borderRadius: 32, background: "#2FAE5E", border: "5px solid #1E7A3C", color: "#fff", fontSize: 38, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${m})`, fontFamily: FT.ui }}>
                  ✓
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </AbsoluteFill>
    );
  }
  const vai = sai(rev(f, 2, ESCOLHE - 2));
  const escolhido = f >= ESCOLHE;
  return (
    <AbsoluteFill style={{ background: "#38416E" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, bottom: 0, background: "#2C3459" }} />
      <div style={{ position: "absolute", left: 30, top: 26, background: "#FFFFFF", borderRadius: 10, padding: "12px 20px", fontFamily: FT.ui, fontSize: 24, fontWeight: 600, color: COR.tinta, display: "flex", gap: 12, alignItems: "center" }}>
        <span style={{ width: 12, height: 12, borderRadius: 6, background: COR.tinta }} /> Corrigir os erros deste e-mail
      </div>
      {MODELOS.map((mo, k) => {
        const x = 300 + k * 160;
        const pula = escolhido && k === 3 ? Math.abs(Math.sin((f - ESCOLHE) * 0.4)) * 26 : 0;
        return (
          <div key={mo.nome} style={{ opacity: escolhido && k !== 3 ? 0.45 : 1 }}>
            <Caranguejo x={x} y={360 - pula} cel={mo.cel} feliz={escolhido && k === 3} />
          </div>
        );
      })}
      {escolhido ? <div style={{ position: "absolute", left: 780 - 60, top: 368, width: 120, height: 14, borderRadius: "50%", background: "#5CF0A0", opacity: 0.6 }} /> : null}
      <Caranguejo x={lerp(-40, 700, vai)} y={400} cel={7} acessorio="bone" anda={vai < 1 ? quadro(f, 3) : 0} />
    </AbsoluteFill>
  );
};
