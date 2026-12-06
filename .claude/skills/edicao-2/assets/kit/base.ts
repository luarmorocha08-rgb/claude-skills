import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { AMP, BLOCOS, LINHAS } from "./dados";

/**
 * Base da EDIÇÃO 2 (reel "mod"): a edição do reel do @opusjake sobre os mods do Claude.
 * Fundo off-white com grade, um cartão de animação no alto, o Kaio embaixo e a legenda num chip
 * escuro na emenda. Em três momentos a animação toma a tela inteira.
 * Tudo é dirigido pelo frame (30 fps), sem estado: qualquer frame pode ser renderizado sozinho.
 */
export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const COR = {
  fundo: "#EEEDE9",
  grade: "rgba(0,0,0,0.035)",
  chip: "#353432",
  coral: "#D97757",
  coralEscuro: "#B95C3E",
  coralClaro: "#E8957A",
  olho: "#1B1A19",
  tinta: "#1F1E1C",
  cinza: "#73716C",
  cinzaClaro: "#A9A7A0",
  claude: "#FAF9F5",
  claude2: "#F0EEE6",
  borda: "#E3E0D6",
  escuro: "#1C1C1E",
  escuro2: "#2A2A2D",
  verde: "#5CF0A0",
  verdeTexto: "#0F8048",
  ouro: "#F2C14E",
  azul: "#3B82F6",
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** progresso 0→1 de uma animação que começa em `ini` e dura `dur` frames */
export const rev = (f: number, ini: number, dur: number) => clamp((f - ini) / dur);
export const suave = (t: number) => t * t * (3 - 2 * t);
export const sai = (t: number) => 1 - Math.pow(1 - t, 3);
export const entra = (t: number) => t * t * t;
/** passa do alvo e volta (para coisas que "pulam" no lugar) */
export const estala = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
/** aleatório fixo por semente (0 a 1) */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** pulinho de pixel: 0 ou 1 alternando a cada `passo` frames (bichinhos andando em quadros) */
export const quadro = (f: number, passo = 6) => Math.floor(f / passo) % 2;
/** quantos caracteres de `texto` já foram digitados entre `ini` e `ini + dur` */
export const digita = (texto: string, f: number, ini: number, dur: number) => texto.slice(0, Math.round(texto.length * rev(f, ini, dur)));

/** volume da voz no frame absoluto (0 a 1) */
export const voz = (abs: number) => AMP[clamp(Math.round(abs), 0, AMP.length - 1)] ?? 0;

/**
 * Tempos de uma cena, a partir dos segmentos da narração que ela cobre.
 * `t("d2")` = frame (dentro da cena) em que o segmento d2 começa;
 * `quando("d2", "promo")` = frame (dentro da cena) em que a palavra é dita.
 */
export const cena = (...segs: string[]) => {
  const ini = BLOCOS[segs[0]][0];
  const fim = BLOCOS[segs[segs.length - 1]][1];
  return {
    ini,
    fim,
    dur: fim - ini,
    t: (seg: string) => BLOCOS[seg][0] - ini,
    quando: (seg: string, trecho: string, padrao = 0) => {
      for (const l of LINHAS) {
        if (l.seg !== seg) continue;
        for (const p of l.palavras) if (p.w.toLowerCase().includes(trecho.toLowerCase())) return p.at - ini;
      }
      return BLOCOS[seg][0] - ini + padrao;
    },
  };
};

/* ---------------------------- fontes ---------------------------- */

export const FT = {
  /** interface (botões, títulos de janela) */
  ui: '"M Inter", sans-serif',
  /** o texto das respostas do Claude: serifada */
  serif: '"M Lora", serif',
  /** legenda do chip e rótulos técnicos */
  mono: '"M Mono", monospace',
  /** balões e plaquinhas das cenas em pixel */
  pixel: '"M Pixel", monospace',
  /** números e rótulos grandes em pixel (lê melhor que a Pixelify) */
  jersey: '"M Jersey", monospace',
};

const ARQUIVOS: [string, string, string][] = [
  ["M Inter", "fonts/Inter.ttf", "100 900"],
  ["M Lora", "fonts/Lora.ttf", "400 700"],
  ["M Mono", "fonts/JetBrainsMono-700.woff2", "700"],
  ["M Pixel", "fonts/PixelifySans.ttf", "400 700"],
  ["M Jersey", "fonts/Jersey10.ttf", "400"],
];

let prontas: Promise<void> | null = null;
export const carregaFontes = () => {
  if (prontas || typeof document === "undefined") return prontas ?? Promise.resolve();
  const h = delayRender("fontes do reel mod");
  prontas = Promise.all(
    ARQUIVOS.map(([nome, arq, peso]) =>
      new FontFace(nome, `url(${staticFile(arq)})`, { weight: peso, style: "normal" }).load().then((f) => {
        document.fonts.add(f);
      })
    )
  ).then(() => continueRender(h));
  return prontas;
};
carregaFontes();

export const useFontes = () => {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const h = delayRender("fontes");
    carregaFontes().then(() => {
      setOk(true);
      continueRender(h);
    });
  }, []);
  return ok;
};
