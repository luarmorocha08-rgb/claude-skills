import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { COR, FT, W, H, clamp } from "./base";
import { CENAS, DefCena, LINHAS } from "./dados";
import { CenaCTA } from "./CenaCTA";

/**
 * A tela da EDIÇÃO 2 (medidas do kit da skill): cartão de animação no alto, o Raul embaixo, o chip
 * da legenda na emenda. Em "cheia" a animação 3D toma a tela e o rosto some.
 */
export const CARTAO = { x: 90, y: 256, w: 900, h: 440 };
export const CHEIA = { x: 90, y: 250, w: 900, h: 1090 };
export const EMENDA = 770;
const CHIP_Y = { cartao: 763, cheia: 1423 };
type Ret = { x: number; y: number; w: number; h: number };
export const modo = (c: DefCena) => (c.faixa === "cheia" ? "cheia" : "cartao");

export const Fundo: React.FC = () => (
  <AbsoluteFill
    style={{
      background: COR.fundo,
      backgroundImage: `linear-gradient(${COR.grade} 2px, transparent 2px), linear-gradient(90deg, ${COR.grade} 2px, transparent 2px)`,
      backgroundSize: "90px 90px",
    }}
  />
);

export const Moldura: React.FC<{ m: "cartao" | "cheia"; children: React.ReactNode; fundo?: string; rect?: Ret }> = ({ m, children, fundo = "#120C08", rect }) => {
  const r = rect ?? (m === "cheia" ? CHEIA : CARTAO);
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 26, overflow: "hidden", background: fundo, boxShadow: "0 22px 48px rgba(40,30,20,0.16), 0 3px 8px rgba(40,30,20,0.08)" }}>
      {children}
    </div>
  );
};

export const ChipTexto: React.FC<{ texto: string; y: number; tam?: number; fundo?: string }> = ({ texto, y, tam = 50, fundo = COR.chip }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: y, display: "flex", justifyContent: "center", transform: "translateY(-50%)" }}>
    <div
      style={{
        background: fundo, color: "#FFFFFF", fontFamily: FT.mono, fontWeight: 700, fontSize: tam, letterSpacing: "0.12em", lineHeight: 1,
        padding: `${tam * 0.36}px ${tam * 0.52}px ${tam * 0.36}px ${tam * 0.68}px`, borderRadius: 12, whiteSpace: "nowrap", boxShadow: "0 6px 16px rgba(0,0,0,0.18)",
      }}
    >
      {texto}
    </div>
  </div>
);

/** a legenda: a linha inteira de uma vez, 1 a 3 palavras */
export const Chip: React.FC<{ cena: DefCena; abs: number }> = ({ cena, abs }) => {
  const l = LINHAS.find((x) => x.cena === cena.id && abs >= x.at && abs < x.end);
  return l ? <ChipTexto texto={l.texto} y={CHIP_Y[modo(cena)]} /> : null;
};

/** a animação 3D dentro do cartão: o trecho do clipe, com o zoom lento contínuo do formato */
const Clipe3D: React.FC<{ cena: DefCena }> = ({ cena }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ transform: `scale(${1.02 + f * 0.0007})`, transformOrigin: `50% ${cena.foco}%` }}>
      <OffthreadVideo
        src={staticFile(`3d/${cena.clipe}_limpo.mp4`)}
        startFrom={Math.round(cena.desde * 30)}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${cena.foco}%` }}
      />
    </AbsoluteFill>
  );
};

/* ---------------------------- o Raul embaixo ---------------------------- */
/** punch-in diferente a cada corte, como nos vídeos de rosto */
const ZOOMS = [1, 1.07, 1.02, 1.1, 1.04, 1.08];
/** onde fica o rosto na gravação (fração vertical do quadro de 720 × 1280) */
const ROSTO_Y = 88;

export const PainelBaixo: React.FC<{ cena: DefCena; abs: number; topo?: number; desde?: number }> = ({ cena, abs, topo = EMENDA, desde = 0 }) => {
  const k = CENAS.indexOf(cena);
  const zoom = 1.12 * ZOOMS[k % ZOOMS.length] + clamp((abs - cena.ini) / 300) * 0.03;
  return (
    <div style={{ position: "absolute", left: 0, top: topo, width: W, height: H - EMENDA, overflow: "hidden", background: "#CFC8BD" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 30%" }}>
        {/* fica na raiz da composição: o frame do vídeo é o próprio frame do reel (na capa, desde = o frame escolhido) */}
        <OffthreadVideo src={staticFile("rosto.mp4")} startFrom={desde} muted style={{ position: "absolute", left: 0, top: 0, width: W, height: H - EMENDA, objectFit: "cover", objectPosition: `50% ${ROSTO_Y}%` }} />
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.14) 100%)" }} />
    </div>
  );
};

export const CenaNaTela: React.FC<{ cena: DefCena }> = ({ cena }) => (
  <Moldura m={modo(cena)} fundo={cena.clipe === "cta" ? "#FFFFFF" : undefined}>
    {cena.clipe === "cta" ? <CenaCTA cena={cena} /> : <Clipe3D cena={cena} />}
  </Moldura>
);

export const Sobre: React.FC<{ cena: DefCena; abs: number }> = ({ cena, abs }) => (
  <>
    {modo(cena) === "cartao" ? <PainelBaixo cena={cena} abs={abs} /> : null}
    <Chip cena={cena} abs={abs} />
  </>
);
