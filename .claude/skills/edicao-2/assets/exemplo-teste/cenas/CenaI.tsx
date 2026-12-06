import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, clamp, estala, lerp, rev } from "../base";
import { Pessoa } from "../cenarios";
import { Celular } from "../kit_acha";
import { Balao } from "../pixel";
import { Foto, centra, ret } from "../pecas";

/**
 * I · "quem ia achar era o dono, com cliente na cadeira." — a barbearia em pixel: o cliente de capa na
 * cadeira, o dono com o celular mostrando o defeito; "!!!" em "dono", o cliente olha em "cliente", a cadeira
 * dá um pulinho em "cadeira".
 */
const T = cena("e2");
const DONO = T.quando("e2", "dono") - 3;
const CLIENTE = T.quando("e2", "cliente") - 2;
const CADEIRA = T.quando("e2", "cadeira") - 2;
const TEL = { w: 150, h: 267 };

export const CenaI: React.FC = () => {
  const f = useCurrentFrame();
  const kB = rev(f, DONO, 8);
  const pulo = Math.sin(clamp((f - CADEIRA) / 8) * Math.PI) * 18;
  const kC = estala(rev(f, CLIENTE, 8));
  const alarme = f >= DONO ? 0.5 + 0.5 * Math.sin(f / 2.2) : 0;
  return (
    <AbsoluteFill style={{ background: "#EFE6D2", overflow: "hidden" }}>
      {/* parede listrada, espelho e o poste de barbeiro */}
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: i * 80 + 30, top: 0, width: 10, height: 780, background: "#E6DAC0" }} />
      ))}
      <div style={{ position: "absolute", left: 90, top: 120, width: 360, height: 420, background: "#BFD7E0", border: "16px solid #3A2A1E", borderRadius: 18 }}>
        <div style={{ position: "absolute", left: 30, top: 20, width: 60, height: 360, background: "rgba(255,255,255,0.45)", transform: "skewX(-12deg)" }} />
      </div>
      <div style={{ position: "absolute", left: 800, top: 140, width: 50, height: 300, borderRadius: 25, border: "6px solid #3A2A1E", background: "repeating-linear-gradient(135deg, #D33 0 22px, #FFF 22px 44px, #2E58B8 44px 66px, #FFF 66px 88px)", backgroundPosition: `0 ${f * 3}px` }} />
      {/* chão xadrez */}
      <div style={{ position: "absolute", left: 0, top: 780, width: 900, height: 310, backgroundImage: "conic-gradient(#1B1A19 90deg, #F3F0E7 90deg 180deg, #1B1A19 180deg 270deg, #F3F0E7 270deg)", backgroundSize: "120px 120px" }} />
      {/* a cadeira com o cliente de capa */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 900, height: 1090, transform: `translateY(${-pulo}px)` }}>
        <div style={{ position: "absolute", left: 175, top: 440, width: 230, height: 250, background: "#8E2B2B", borderRadius: "24px 24px 8px 8px", border: "6px solid #5C1717" }} />
        <div style={{ transform: `rotate(${lerp(0, 8, kC)}deg)`, transformOrigin: "290px 640px", position: "absolute", inset: 0 }}>
          <Pessoa x={290} y={720} cel={24} cabelo="#3A2416" pele="#C98B5E" roupa="#5C7FA8" />
        </div>
        <div style={{ position: "absolute", left: 170, top: 545, width: 240, height: 190, background: "#FFFFFF", clipPath: "polygon(30% 0, 70% 0, 100% 100%, 0 100%)", borderBottom: "6px solid #D9D5CB" }} />
        <div style={{ position: "absolute", left: 150, top: 700, width: 280, height: 56, background: "#8E2B2B", borderRadius: 14, border: "6px solid #5C1717" }} />
        <div style={{ position: "absolute", left: 270, top: 756, width: 40, height: 70, background: "#B8BCC4", border: "5px solid #6E7380" }} />
        <div style={{ position: "absolute", left: 190, top: 820, width: 200, height: 26, background: "#B8BCC4", borderRadius: 13, border: "5px solid #6E7380" }} />
      </div>
      {/* o dono com o celular */}
      <Pessoa x={740} y={940} cel={24} cabelo="#1B1A19" pele="#8D5A3B" roupa="#1F1E1C" calca="#2C2C30" />
      <Celular x={560} y={470} l={TEL.w} style={{ transform: "rotate(-8deg)", boxShadow: `0 0 0 ${8 + alarme * 10}px rgba(224,53,43,${0.25 + alarme * 0.35}), 0 20px 44px rgba(0,0,0,0.28)` }}>
        <Foto v="bug" r={centra(ret("bug", ".folha"), 330, TEL)} box={TEL} />
      </Celular>
      <Balao x={770} y={560} texto="!!!" tam={64} aparece={kB} />
    </AbsoluteFill>
  );
};
