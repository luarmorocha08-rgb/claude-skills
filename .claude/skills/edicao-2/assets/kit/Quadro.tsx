import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COR, FT, H, W, clamp, useFontes, voz } from "./base";
import { LINHAS_CHIP } from "./legenda";
import { ROSTO } from "./rosto";
import { CENAS, DefCena, tempoCena } from "./roteiro";

/**
 * A tela da edição 2. Dois modos, trocados em corte seco como na referência:
 *
 *   cartao  o cartão de animação no alto (900 × 440), o Kaio embaixo (y 770 em diante) e o chip
 *           da legenda na emenda (centro em y 763)
 *   cheia   a animação toma a tela: cartão alto (900 × 1090) e o chip logo abaixo (y 1423)
 *
 * O modo de cada cena vem do campo `faixa` do roteiro.json ("cartao" ou "cheia").
 * As cenas desenham em coordenadas DO CARTÃO (0,0 = canto de cima à esquerda).
 */
export const CARTAO = { x: 90, y: 256, w: 900, h: 440 };
export const CHEIA = { x: 90, y: 250, w: 900, h: 1090 };
export const EMENDA = 770;
const CHIP_Y = { cartao: 763, cheia: 1423 };

type Retangulo = { x: number; y: number; w: number; h: number };

export const modo = (c: DefCena) => (c.faixa === "cheia" ? "cheia" : "cartao");

/** o fundo off-white com a grade bem clarinha */
export const Fundo: React.FC = () => (
  <AbsoluteFill
    style={{
      background: COR.fundo,
      backgroundImage: `linear-gradient(${COR.grade} 2px, transparent 2px), linear-gradient(90deg, ${COR.grade} 2px, transparent 2px)`,
      backgroundSize: "90px 90px",
      backgroundPosition: "0 0",
    }}
  />
);

/** o cartão onde a cena acontece: cantos redondos, sombra macia, tudo recortado dentro */
export const Moldura: React.FC<{ m: "cartao" | "cheia"; children: React.ReactNode; fundo?: string; rect?: Retangulo }> = ({ m, children, fundo = "#FFFFFF", rect }) => {
  const r = rect ?? (m === "cheia" ? CHEIA : CARTAO);
  return (
    <div
      style={{
        position: "absolute",
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        borderRadius: 26,
        overflow: "hidden",
        background: fundo,
        boxShadow: "0 22px 48px rgba(40,30,20,0.16), 0 3px 8px rgba(40,30,20,0.08)",
      }}
    >
      {children}
    </div>
  );
};

/** o chip escuro com texto em mono caixa alta (a legenda, e os títulos da capa) */
export const ChipTexto: React.FC<{ texto: string; y: number; tam?: number; fundo?: string }> = ({ texto, y, tam = 50, fundo = COR.chip }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: y, display: "flex", justifyContent: "center", transform: "translateY(-50%)" }}>
    <div
      style={{
        background: fundo,
        color: "#FFFFFF",
        fontFamily: FT.mono,
        fontWeight: 700,
        fontSize: tam,
        letterSpacing: "0.12em",
        lineHeight: 1,
        padding: `${tam * 0.36}px ${tam * 0.52}px ${tam * 0.36}px ${tam * 0.68}px`,
        borderRadius: 12,
        whiteSpace: "nowrap",
        boxShadow: "0 6px 16px rgba(0,0,0,0.18)",
      }}
    >
      {texto}
    </div>
  </div>
);

/** a legenda: 1 a 3 palavras por vez (legenda.ts), a linha inteira de uma vez */
export const Chip: React.FC<{ cena: DefCena; abs: number }> = ({ cena, abs }) => {
  const linha = LINHAS_CHIP.find((l) => cena.segs.includes(l.seg) && abs >= l.at && abs < l.end);
  if (!linha) return null;
  return <ChipTexto texto={linha.palavras.map((p) => p.w).join(" ").toUpperCase()} y={CHIP_Y[modo(cena)]} />;
};

/* ---------------------------- o Kaio na metade de baixo ---------------------------- */

/** aproximação da "câmera" em cada cena: muda no corte (punch-in), como nos vídeos de rosto */
const ZOOMS = [1, 1.07, 1.02, 1.1, 1.04, 1.08];
/** gesto do boneco em cada cena (só na prévia sem gravação) */
const POSES = ["explica", "idle", "aponta_dir", "confiante", "explica", "aponta_dir", "idle"];

const boca = (v: number, abs: number) => (v < 0.12 ? "fechada" : v < 0.38 ? "semiaberta" : abs % 9 < 3 && v > 0.7 ? "O" : "aberta");

/** a sala atrás do boneco (desfocada, como fundo de câmera) */
const Sala: React.FC = () => (
  <AbsoluteFill style={{ filter: "blur(5px)", transform: "scale(1.04)" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #D8D3CA 0%, #CEC7BC 60%, #BDB5A8 100%)" }} />
    {/* quadro na parede */}
    <div style={{ position: "absolute", left: -30, top: 300, width: 300, height: 360, background: "#4A4440", padding: 10 }}>
      <div style={{ width: "100%", height: "100%", background: "linear-gradient(170deg, #5E7896 0%, #8EA3B8 35%, #3F5672 55%, #A9B6C2 75%, #536A85 100%)" }} />
    </div>
    {/* batente da porta à direita */}
    <div style={{ position: "absolute", right: 30, top: 120, width: 70, height: 1100, background: "#5A4030" }} />
    <div style={{ position: "absolute", right: -60, top: 160, width: 90, height: 1100, background: "#E4DFD6" }} />
    {/* interruptor */}
    <div style={{ position: "absolute", left: 880, top: 560, width: 26, height: 42, background: "#EFEBE4", borderRadius: 3 }} />
  </AbsoluteFill>
);

/** o boneco pixel falando no lugar do rosto (prévia, enquanto a gravação não chega) */
const Boneco: React.FC<{ abs: number; pose: string; feliz: boolean }> = ({ abs, pose, feliz }) => {
  const v = voz(abs);
  const cel = 28;
  const p = pose === "aceno" ? (Math.floor(abs / 7) % 2 ? "aceno_a" : "aceno_b") : pose;
  const olhos = (abs + 40) % 97 < 4 ? "piscando" : feliz ? "feliz" : "normal";
  // balanço de quem fala: a cabeça sobe um tiquinho com a voz e o corpo respira
  const bob = -v * 10 + Math.sin(abs * 0.09) * 4;
  const lado = Math.sin(abs * 0.05 + 1.3) * 6;
  const parte = (file: string, px: number, py: number, w: number, h: number) => (
    <Img src={staticFile(`avatar/kaiov/${file}.png`)} style={{ position: "absolute", left: px * cel, top: py * cel, width: w * cel, height: h * cel, imageRendering: "pixelated" }} />
  );
  return (
    <>
      <Sala />
      <div style={{ position: "absolute", left: W / 2 - 16 * cel + lado, top: 150 + bob, width: 32 * cel, height: 43 * cel, filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.25))" }}>
        {parte(`corpo_${p}`, 0, 0, 32, 43)}
        {parte(`olhos_${olhos}`, 10, 6, 12, 5)}
        {parte(`boca_${boca(v, abs)}`, 12, 14, 8, 5)}
      </div>
    </>
  );
};

/** um quadro da gravação do rosto (public/<pasta>/0000.jpg...), o mesmo frame do reel */
const Gravacao: React.FC<{ abs: number }> = ({ abs }) => {
  const f = Math.min(ROSTO.quadros - 1, Math.max(0, Math.round(abs)));
  return <Img src={staticFile(`${ROSTO.pasta}/${String(f).padStart(4, "0")}.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: W, height: H - EMENDA, objectFit: "cover" }} />;
};

/** o painel de baixo: a gravação do rosto, ou o boneco se ela ainda não existe */
export const PainelBaixo: React.FC<{ cena: DefCena; abs: number; topo?: number }> = ({ cena, abs, topo = EMENDA }) => {
  const k = CENAS.indexOf(cena);
  const ultima = k === CENAS.length - 1;
  const zoom = ZOOMS[k % ZOOMS.length] + clamp((abs - tempoCena(cena).ini) / 300) * 0.03;
  return (
    <div style={{ position: "absolute", left: 0, top: topo, width: W, height: H - EMENDA, overflow: "hidden", background: "#CFC8BD" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 32%" }}>
        {ROSTO.quadros > 0 ? <Gravacao abs={abs} /> : <Boneco abs={abs} pose={ultima ? "aceno" : POSES[k % POSES.length]} feliz={ultima} />}
      </div>
      {/* leve vinheta, como lente de celular */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.14) 100%)" }} />
    </div>
  );
};

/* ---------------------------- montagem ---------------------------- */

/** uma cena com a sua moldura (o conteúdo da cena desenha dentro do cartão) */
export const CenaNaTela: React.FC<{ cena: DefCena; Comp: React.FC }> = ({ cena, Comp }) => (
  <Moldura m={modo(cena)}>
    <Comp />
  </Moldura>
);

/** o que fica por cima da cena: o Kaio (no modo cartão) e o chip */
export const Sobre: React.FC<{ cena: DefCena; abs: number }> = ({ cena, abs }) => (
  <>
    {modo(cena) === "cartao" ? <PainelBaixo cena={cena} abs={abs} /> : null}
    <Chip cena={cena} abs={abs} />
  </>
);

/** prévia de UMA cena, com o Kaio e o chip nos tempos certos (frame 0 = primeiro frame da cena) */
export const fazPrevia = (id: string, Comp: React.FC) => {
  const cena = CENAS.find((c) => c.id === id)!;
  const { ini, dur } = tempoCena(cena);
  const Previa: React.FC = () => {
    const f = useCurrentFrame();
    const fontes = useFontes();
    if (!fontes) return null;
    return (
      <AbsoluteFill>
        <Fundo />
        <Sequence durationInFrames={dur} layout="none">
          <CenaNaTela cena={cena} Comp={Comp} />
        </Sequence>
        <Sobre cena={cena} abs={ini + f} />
      </AbsoluteFill>
    );
  };
  return { Previa, dur };
};
