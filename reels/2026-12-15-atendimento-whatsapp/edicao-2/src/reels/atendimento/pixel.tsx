import React from "react";
import { COR, FT } from "./base";

/**
 * As peças em pixel art do reel: tudo desenhado em células (SVG com crispEdges), sem imagem pronta.
 * Coordenadas das props em PIXELS da tela; o desenho interno em CÉLULAS.
 */

type Estilo = React.CSSProperties;

/** um <svg> com viewBox contado em células, posicionado em (x, y) px */
export const Px: React.FC<{ w: number; h: number; cel: number; x?: number; y?: number; style?: Estilo; children: React.ReactNode }> = ({ w, h, cel, x = 0, y = 0, style, children }) => (
  <svg width={w * cel} height={h * cel} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" style={{ position: "absolute", left: x, top: y, overflow: "visible", ...style }}>
    {children}
  </svg>
);

/** um retângulo em células */
export const Q: React.FC<{ x: number; y: number; w?: number; h?: number; c: string; o?: number }> = ({ x, y, w = 1, h = 1, c, o }) => <rect x={x} y={y} width={w} height={h} fill={c} opacity={o} />;

/** desenha um mapa de caracteres (cada um é uma célula; "." é vazio), juntando as corridas iguais */
export const celulas = (mapa: string[], cores: Record<string, string>, dx = 0, dy = 0) => {
  const out: React.ReactNode[] = [];
  mapa.forEach((linha, y) => {
    let x = 0;
    while (x < linha.length) {
      const ch = linha[x];
      let n = 1;
      while (x + n < linha.length && linha[x + n] === ch) n++;
      if (ch !== "." && ch !== " " && cores[ch]) out.push(<rect key={`${y}-${x}`} x={x + dx} y={y + dy} width={n} height={1} fill={cores[ch]} />);
      x += n;
    }
  });
  return out;
};

/** sprite solto: (x, y) = centro da base, em px */
export const Sprite: React.FC<{ mapa: string[]; cores: Record<string, string>; cel: number; x: number; y: number; espelha?: boolean; rot?: number; style?: Estilo }> = ({ mapa, cores, cel, x, y, espelha, rot = 0, style }) => {
  const w = Math.max(...mapa.map((l) => l.length));
  const h = mapa.length;
  return (
    <Px w={w} h={h} cel={cel} x={x - (w * cel) / 2} y={y - h * cel} style={{ transform: `scaleX(${espelha ? -1 : 1}) rotate(${rot}deg)`, transformOrigin: "50% 100%", ...style }}>
      {celulas(mapa, cores)}
    </Px>
  );
};

/* ---------------------------- o caranguejo do Claude ---------------------------- */

const CORPO = ["..########..", "..########..", "############", "############", "..########..", "..########.."];
const PERNAS = [
  ["..l.l..l.l..", "..l.l..l.l.."],
  [".l.l..l.l...", ".l.l..l.l..."],
];

export type Acessorio = "capacete" | "carteiro" | "gravata" | "fone" | "bone" | "nenhum";

export const ACESSORIOS: Record<Exclude<Acessorio, "nenhum">, { mapa: string[]; cores: Record<string, string>; dy: number }> = {
  capacete: { mapa: ["....####....", "...##LL##...", "..##YLLY##..", ".##########."], cores: { "#": "#F2C230", Y: "#E0A91C", L: "#FFF4C2" }, dy: -3 },
  carteiro: { mapa: ["..########..", "..###GG###..", ".##########."], cores: { "#": "#2C4FA3", G: "#F2C230" }, dy: -2 },
  bone: { mapa: ["...######...", "..########..", "..##########"], cores: { "#": "#2E7D5B" }, dy: -2 },
  gravata: { mapa: ["....w..w....", ".....tt.....", ".....tt.....", "......t....."], cores: { w: "#FFFFFF", t: "#22346B" }, dy: 2 },
  fone: {
    mapa: ["...######...", "..#......#..", ".#........#.", "pp........pp", "pp........pp", "pp........pp"],
    cores: { "#": "#3A3A44", p: "#7A5CFF" },
    dy: -3,
  },
};

/**
 * O mascote (12 × 8 células). (x, y) = ponto entre as patas, em px; `cel` = tamanho da célula.
 * `anda` alterna as patas; `piscar` fecha os olhos; `acessorio` veste o bicho.
 */
export const Caranguejo: React.FC<{
  x: number;
  y: number;
  cel?: number;
  anda?: number;
  piscar?: boolean;
  feliz?: boolean;
  acessorio?: Acessorio;
  espelha?: boolean;
  cor?: string;
  rot?: number;
  style?: Estilo;
}> = ({ x, y, cel = 10, anda = 0, piscar, feliz, acessorio = "nenhum", espelha, cor = COR.coral, rot = 0, style }) => {
  const acc = acessorio !== "nenhum" ? ACESSORIOS[acessorio] : null;
  const topo = acc ? Math.min(0, acc.dy) : 0;
  return (
    <Px w={12} h={8 - topo} cel={cel} x={x - 6 * cel} y={y - (8 - topo) * cel} style={{ transform: `scaleX(${espelha ? -1 : 1}) rotate(${rot}deg)`, transformOrigin: "50% 100%", ...style }}>
      <g transform={`translate(0 ${-topo})`}>
        {celulas(CORPO, { "#": cor })}
        {celulas(PERNAS[anda % 2], { l: cor }, 0, 6)}
        {/* sombra de baixo do corpo */}
        <Q x={2} y={5} w={8} h={1} c="#000" o={0.08} />
        {piscar ? (
          <>
            <Q x={3} y={1.5} w={1} h={0.4} c={COR.olho} />
            <Q x={8} y={1.5} w={1} h={0.4} c={COR.olho} />
          </>
        ) : feliz ? (
          <>
            <Q x={3} y={1} w={1} h={0.5} c={COR.olho} />
            <Q x={8} y={1} w={1} h={0.5} c={COR.olho} />
          </>
        ) : (
          <>
            <Q x={3} y={1} c={COR.olho} />
            <Q x={8} y={1} c={COR.olho} />
          </>
        )}
        {acc ? celulas(acc.mapa, acc.cores, 0, acc.dy) : null}
      </g>
    </Px>
  );
};

/* ---------------------------- objetos ---------------------------- */

export const PICARETA = { mapa: ["..ggggg...", ".g.....gg.", "g...m...g.", "...m......", "..m.......", ".m........", "m........."], cores: { g: "#8E9AA6", m: "#7A4A26" } };
export const ENVELOPE = { mapa: ["wwwwwwwww", "wkwwwwwkw", "wwkwwwkww", "wwwkrkwww", "wwwwrwwww", "wwwwwwwww"], cores: { w: "#FFFFFF", k: "#B9B4A8", r: "#D23B3B" } };
export const MALETA = { mapa: ["...mmm...", "..m...m..", "bbbbbbbbb", "bbbbgbbbb", "bbbbbbbbb", "bbbbbbbbb"], cores: { m: "#4A2E18", b: "#8B5A2B", g: "#F2C230" } };
export const PRANCHETA = { mapa: ["..ggg..", "bbbbbbb", "bwwwwwb", "bwkkkwb", "bwwwwwb", "bwkk.wb", "bwwwwwb", "bwkkkwb", "bbbbbbb"], cores: { g: "#9AA0A6", b: "#8B5A2B", w: "#FFFFFF", k: "#4A4A4A" } };
export const NOTA = { mapa: ["gggggggggg", "glllllllg.", "gll$$$llg.", "glllllllg.", "gggggggggg"], cores: { g: "#2E8B4E", l: "#7BD49A", $: "#1E5E33" } };
export const SACO = { mapa: ["...bb...", "..b..b..", ".ssssss.", "sssggsss", "ssg$$gss", "sssggsss", ".ssssss."], cores: { b: "#6B4A2A", s: "#C9A46A", g: "#2E8B4E", $: "#F2C230" } };
export const PLANTA = { mapa: ["..g.g..", ".gggg.g", "g.ggg.g", ".ggggg.", "..ggg..", "..ttt..", ".ttttt.", ".ttttt.", "..ttt.."], cores: { g: "#4E9A4A", t: "#B5653A" } };
export const CANECA = { mapa: ["wwwww.", "wrrrww", "wwwwwww", "wwwww.w", "wwwwww.", "wwwww."], cores: { w: "#F5F1E6", r: "#D23B3B" } };

/** a moeda (vista de lado numa pilha ou de frente) */
export const Moeda: React.FC<{ x: number; y: number; cel?: number; frente?: boolean }> = ({ x, y, cel = 5, frente }) =>
  frente ? (
    <Sprite mapa={[".ooo.", "oyyyo", "oy$yo", "oyyyo", ".ooo."]} cores={{ o: "#C98E12", y: "#F2C230", $: "#C98E12" }} cel={cel} x={x} y={y} />
  ) : (
    <Px w={8} h={2} cel={cel} x={x - 4 * cel} y={y - 2 * cel}>
      <Q x={0} y={0} w={8} h={1} c="#F2C230" />
      <Q x={0} y={1} w={8} h={1} c="#C98E12" />
    </Px>
  );

/** o asterisco do Claude (não é pixel: é o logo) */
export const Estrela: React.FC<{ x: number; y: number; tam: number; cor?: string; giro?: number; style?: Estilo }> = ({ x, y, tam, cor = COR.coral, giro = 0, style }) => {
  const raios = [1, 0.82, 0.95, 0.78, 1, 0.86, 0.92, 0.8, 0.98, 0.84, 0.9, 0.79];
  return (
    <svg width={tam} height={tam} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - tam / 2, top: y - tam / 2, transform: `rotate(${giro}deg)`, ...style }}>
      {raios.map((r, i) => {
        const a = (i / raios.length) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * 9} y1={Math.sin(a) * 9} x2={Math.cos(a) * 48 * r} y2={Math.sin(a) * 48 * r} stroke={cor} strokeWidth={9} strokeLinecap="round" />;
      })}
      <circle r={13} fill={cor} />
    </svg>
  );
};

/** balão de fala em pixel: (x, y) = ponta do rabinho, em px */
export const Balao: React.FC<{ x: number; y: number; texto: React.ReactNode; tam?: number; largura?: number; aparece?: number; style?: Estilo }> = ({ x, y, texto, tam = 30, largura, aparece = 1, style }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${aparece})`, transformOrigin: "50% 100%", opacity: aparece > 0.02 ? 1 : 0, ...style }}>
    <div
      style={{
        position: "relative",
        background: "#FFFFFF",
        border: "5px solid #1B1A19",
        padding: "10px 20px 12px",
        fontFamily: FT.pixel,
        fontWeight: 600,
        fontSize: tam,
        lineHeight: 1.05,
        color: "#1B1A19",
        textAlign: "center",
        whiteSpace: largura ? "normal" : "nowrap",
        width: largura,
        clipPath: "polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)",
      }}
    >
      {texto}
    </div>
    <svg width={20} height={16} viewBox="0 0 5 4" shapeRendering="crispEdges" style={{ position: "absolute", left: "50%", bottom: -12, transform: "translateX(-50%)" }}>
      <rect x={0} y={0} width={5} height={1} fill="#1B1A19" />
      <rect x={1} y={0} width={3} height={1} fill="#FFFFFF" />
      <rect x={1} y={1} width={3} height={1} fill="#1B1A19" />
      <rect x={2} y={1} width={1} height={1} fill="#FFFFFF" />
      <rect x={2} y={2} width={1} height={1} fill="#1B1A19" />
    </svg>
  </div>
);

/* ---------------------------- cartuchos e console ---------------------------- */

export type DefCartucho = { n: string; nome: string; cor: string; escura: string; icone: "chat" | "moeda" | "janela" | "nuvem" | "bomba" | "play" };

export const CARTUCHOS: DefCartucho[] = [
  { n: "1", nome: "CONECTA", cor: "#3E6FE0", escura: "#1E3F9E", icone: "chat" },
  { n: "2", nome: "ECONOMIA", cor: "#2FAE5E", escura: "#18703A", icone: "moeda" },
  { n: "3", nome: "PAINEL", cor: "#7C4DDB", escura: "#4C2A9A", icone: "janela" },
  { n: "4", nome: "MEMÓRIA", cor: "#1FA39A", escura: "#11665F", icone: "nuvem" },
  { n: "5", nome: "AGENDA", cor: "#D8453B", escura: "#8F2420", icone: "bomba" },
  { n: "6", nome: "VÍDEO", cor: "#3B3B44", escura: "#1E1E24", icone: "play" },
];

const ICONES: Record<DefCartucho["icone"], { mapa: string[]; cores: Record<string, string> }> = {
  chat: { mapa: ["wwwwwwww", "wkkwwkkw", "wwwwwwww", "wkkkkkkw", "wwwwwwww", ".ww....."], cores: { w: "#FFFFFF", k: "#D97757" } },
  moeda: { mapa: [".oooooo.", "oyyyyyyo", "oyy$$yyo", "oy$yyyyo", "oyy$$yyo", "oyyyy$yo", "oyy$$yyo", ".oooooo."], cores: { o: "#C98E12", y: "#F2C230", $: "#8A5D05" } },
  janela: { mapa: ["kkkkkkkk", "krwgwwwk", "kkkkkkkk", "kwwwwwwk", "kwppwwwk", "kwppwwwk", "kkkkkkkk"], cores: { k: "#2A2A2D", r: "#E5534B", g: "#5CC46A", w: "#FFFFFF", p: "#B79CFF" } },
  nuvem: { mapa: ["...ww...", ".wwwwww.", "wwwwwwww", "wwwwwwww", ".wwwwww."], cores: { w: "#FFFFFF" } },
  bomba: { mapa: ["....y.", "...k..", ".kkkk.", "kkkkkk", "kkwkkk", "kkkkkk", ".kkkk."], cores: { k: "#1B1A19", w: "#FFFFFF", y: "#F2C230" } },
  play: { mapa: ["kkkkkkkk", "kwwwwwwk", "kwwrwwwk", "kwwrrwwk", "kwwrwwwk", "kwwwwwwk", "kkkkkkkk"], cores: { k: "#FFFFFF", w: "#2A2A2D", r: "#FFFFFF" } },
};

/**
 * O cartucho de um mod (estilo fita de videogame). (x, y) = canto de cima à esquerda, `l` = largura em px.
 * Proporção 5:6. O rótulo é uma etiqueta branca com o número grande, o ícone e o nome.
 */
export const Cartucho: React.FC<{ def: DefCartucho; x: number; y: number; l: number; rot?: number; style?: Estilo }> = ({ def, x, y, l, rot = 0, style }) => {
  const c = l / 20; // célula
  const ic = ICONES[def.icone];
  return (
    <div style={{ position: "absolute", left: x, top: y, width: l, height: l * 1.2, transform: `rotate(${rot}deg)`, ...style }}>
      <Px w={20} h={24} cel={c}>
        {/* contorno e corpo com cantos de pixel */}
        <Q x={1} y={0} w={18} h={24} c="#1B1A19" />
        <Q x={0} y={1} w={20} h={22} c="#1B1A19" />
        <Q x={1} y={1} w={18} h={22} c={def.cor} />
        <Q x={1} y={1} w={18} h={1} c="#FFFFFF" o={0.25} />
        <Q x={17} y={2} w={1} h={20} c={def.escura} o={0.6} />
        <Q x={2} y={22} w={16} h={1} c={def.escura} />
        {/* etiqueta */}
        <Q x={3} y={4} w={14} h={15} c="#1B1A19" />
        <Q x={4} y={5} w={12} h={13} c="#F7F4EC" />
        {/* ranhuras de baixo */}
        {[4, 7, 10, 13].map((k) => (
          <Q key={k} x={k} y={20} w={2} h={1} c={def.escura} />
        ))}
      </Px>
      <div style={{ position: "absolute", left: 4.6 * c, top: 4.9 * c, fontFamily: FT.jersey, fontSize: 2.4 * c, color: "#1B1A19", lineHeight: 1 }}>MOD</div>
      <div style={{ position: "absolute", left: 4.4 * c, top: 6.4 * c, fontFamily: FT.jersey, fontSize: 8.4 * c, color: def.escura, lineHeight: 1, textShadow: `${0.4 * c}px ${0.4 * c}px 0 ${def.cor}55` }}>{def.n}</div>
      <Px w={8} h={8} cel={c * 0.62} x={10.2 * c} y={7.6 * c}>
        {celulas(ic.mapa, ic.cores)}
      </Px>
      <div style={{ position: "absolute", left: 4 * c, width: 12 * c, top: 15.3 * c, fontFamily: FT.jersey, fontSize: 2.3 * c, color: "#1B1A19", textAlign: "center", lineHeight: 1, letterSpacing: 0.1 * c }}>{def.nome}</div>
    </div>
  );
};

/** o console cinza (cartucho entra por cima). (x, y) = centro da base; `l` = largura em px. Proporção 2,4:1 */
export const Console: React.FC<{ x: number; y: number; l: number; luz?: boolean }> = ({ x, y, l, luz }) => {
  const c = l / 48;
  return (
    <Px w={48} h={20} cel={c} x={x - l / 2} y={y - 20 * c}>
      <Q x={1} y={0} w={46} h={20} c="#1B1A19" />
      <Q x={0} y={1} w={48} h={18} c="#1B1A19" />
      <Q x={1} y={1} w={46} h={8} c="#D9D7DE" />
      <Q x={1} y={9} w={46} h={10} c="#BDBAC6" />
      <Q x={1} y={9} w={46} h={1} c="#9C99A8" />
      {/* boca do cartucho */}
      <Q x={14} y={2} w={20} h={5} c="#5B5866" />
      <Q x={15} y={3} w={18} h={3} c="#2D2B33" />
      {/* botões e luz */}
      <Q x={4} y={12} w={6} h={3} c="#8F8C9A" />
      <Q x={38} y={12} w={6} h={3} c="#8F8C9A" />
      <Q x={12} y={12} w={2} h={2} c={luz ? "#FF4A3D" : "#7A2A25"} />
      {["#E5534B", "#F2C230", "#4CAF50", "#3E6FE0"].map((k, i) => (
        <Q key={k} x={20 + i * 2.5} y={14} w={1.5} h={1.5} c={k} />
      ))}
    </Px>
  );
};
