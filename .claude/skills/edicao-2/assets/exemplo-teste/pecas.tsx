import React from "react";
import { Img, staticFile } from "remotion";
import { COR, FT, clamp, estala, lerp, rev, sai, suave } from "./base";
import { FOTO } from "./fotos";

/**
 * Peças do reel TESTE (I03): as fotos do painel da barbearia (fotos_painel.py, página inteira a 390 px de CSS,
 * 3x), na versão "limpo" (o painel de hoje) e "bug" (sem a linha [hidden]{display:none!important}).
 *
 * Recorte = o pedaço da página que aparece, em px de CSS: x, y e largura (a altura sai da proporção da caixa).
 * Tudo vai em tela cheia: o cartão tem 900 × 1090.
 */
type Estilo = React.CSSProperties;
export type V = "limpo" | "bug";
export type Recorte = { x: number; y: number; w: number };
export type Caixa = { x: number; y: number; w: number; h: number };
export const CARD = { w: 900, h: 1090 };
/** a pasta das fotos em public/ = o slug do reel (troque ao copiar para um reel novo) */
const PASTA = "teste";

export const entre = (a: Recorte, b: Recorte, t: number): Recorte => {
  const e = suave(clamp(t));
  return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), w: lerp(a.w, b.w, e) };
};
export const ret = (v: V, sel: string): Caixa => FOTO[v].rets[sel];
/** recorte de largura w centrado numa caixa da página, para uma caixa de tela de proporção box */
export const centra = (c: Caixa, w = 390, box = CARD): Recorte => ({ x: c.x + c.w / 2 - w / 2, y: c.y + c.h / 2 - (w * box.h) / box.w / 2, w });

/** a página do painel recortada dentro de uma caixa (por padrão, o cartão inteiro) */
export const Foto: React.FC<{ v: V; r: Recorte; box?: { w: number; h: number }; style?: Estilo; children?: React.ReactNode }> = ({ v, r, box = CARD, style, children }) => {
  const s = box.w / r.w;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: box.w, height: box.h, overflow: "hidden", background: "#0B0B0B", ...style }}>
      <Img src={staticFile(`${PASTA}/${v}.jpg`)} style={{ position: "absolute", left: -r.x * s, top: -r.y * s, width: 390 * s, height: FOTO[v].h * s }} />
      {children}
    </div>
  );
};

/** moldura em volta de um pedaço da página (coordenadas da página), entra estalando em `ini` */
export const Destaque: React.FC<{ r: Recorte; c: Caixa; f: number; ini: number; folga?: number; cor?: string; box?: { w: number; h: number } }> = ({
  r,
  c,
  f,
  ini,
  folga = 6,
  cor = "#FF4D4D",
  box = CARD,
}) => {
  const k = rev(f, ini, 9);
  if (k <= 0) return null;
  const s = box.w / r.w;
  const e = estala(k);
  return (
    <div
      style={{
        position: "absolute",
        left: (c.x - folga - r.x) * s,
        top: (c.y - folga - r.y) * s,
        width: (c.w + folga * 2) * s,
        height: (c.h + folga * 2) * s,
        border: `${Math.max(6, s * 1.6)}px solid ${cor}`,
        borderRadius: 16,
        boxShadow: `0 0 0 4px rgba(0,0,0,0.45), 0 0 34px ${cor}AA`,
        transform: `scale(${lerp(1.2, 1, e)})`,
        opacity: clamp(k * 2),
      }}
    />
  );
};

/** carimbo grande que bate na tela */
export const Carimbo: React.FC<{ texto: string[]; f: number; ini: number; x: number; y: number; tam?: number; cor?: string; giro?: number }> = ({
  texto,
  f,
  ini,
  x,
  y,
  tam = 72,
  cor = "#E0352B",
  giro = -9,
}) => {
  const k = rev(f, ini, 8);
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${lerp(2.4, 1, sai(k))})`,
        opacity: clamp(k * 2.5),
        border: `9px solid ${cor}`,
        borderRadius: 16,
        padding: "12px 28px 8px",
        color: cor,
        fontFamily: FT.jersey,
        fontSize: tam,
        lineHeight: 0.92,
        textAlign: "center",
        letterSpacing: "0.04em",
        background: "rgba(255,255,255,0.93)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
        whiteSpace: "nowrap",
      }}
    >
      {texto.map((t) => (
        <div key={t}>{t}</div>
      ))}
    </div>
  );
};

/** o círculo de certo (verde) ou errado (vermelho) que estala */
export const Marca: React.FC<{ ok: boolean; x: number; y: number; d?: number; f: number; ini: number }> = ({ ok, x, y, d = 190, f, ini }) => {
  const k = rev(f, ini, 9);
  if (k <= 0) return null;
  const e = estala(k);
  return (
    <div
      style={{
        position: "absolute",
        left: x - d / 2,
        top: y - d / 2,
        width: d,
        height: d,
        borderRadius: d,
        background: ok ? "#1FB45A" : "#E0352B",
        border: "8px solid #FFFFFF",
        boxShadow: "0 14px 34px rgba(0,0,0,0.35)",
        color: "#FFFFFF",
        fontFamily: FT.ui,
        fontWeight: 900,
        fontSize: d * 0.56,
        lineHeight: `${d - 16}px`,
        textAlign: "center",
        transform: `scale(${lerp(0.2, 1, e)}) rotate(${lerp(-25, 0, e)}deg)`,
        opacity: clamp(k * 3),
      }}
    >
      {ok ? "✓" : "✕"}
    </div>
  );
};

/** o "gravando" do celular: cantos do visor e o REC piscando com o tempo correndo */
export const Rec: React.FC<{ f: number; seg0?: number; embaixo?: boolean }> = ({ f, seg0 = 3, embaixo }) => {
  const s = seg0 + Math.floor(f / 30);
  const canto = (pos: Estilo, giro: number) => (
    <div style={{ position: "absolute", width: 70, height: 70, borderTop: "7px solid #FFFFFF", borderLeft: "7px solid #FFFFFF", transform: `rotate(${giro}deg)`, opacity: 0.9, ...pos }} />
  );
  return (
    <>
      {canto({ left: 30, top: 30 }, 0)}
      {canto({ right: 30, top: 30 }, 90)}
      {canto({ right: 30, bottom: 30 }, 180)}
      {canto({ left: 30, bottom: 30 }, 270)}
      <div
        style={{
          position: "absolute",
          left: "50%",
          ...(embaixo ? { bottom: 50 } : { top: 46 }),
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 14,
          background: "rgba(0,0,0,0.72)",
          color: "#FFFFFF",
          fontFamily: FT.mono,
          fontWeight: 700,
          fontSize: 32,
          letterSpacing: "0.08em",
          padding: "10px 22px 8px",
          borderRadius: 12,
        }}
      >
        <span style={{ width: 22, height: 22, borderRadius: 11, background: "#FF3B30", display: "inline-block", opacity: Math.floor(f / 12) % 2 ? 0.35 : 1 }} />
        REC 00:{String(s).padStart(2, "0")}
      </div>
    </>
  );
};

/** janela de app (prévia ou navegador), com a página do painel dentro */
export const Janela: React.FC<{
  titulo: string;
  url?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  children: React.ReactNode;
  style?: Estilo;
}> = ({ titulo, url, x, y, w, h, children, style }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 22,
      overflow: "hidden",
      background: "#FFFFFF",
      border: "3px solid #D9D5CB",
      boxShadow: "0 18px 40px rgba(40,30,20,0.22)",
      ...style,
    }}
  >
    <div style={{ height: 70, background: "#F3F1EC", borderBottom: "2px solid #E3E0D6", display: "flex", alignItems: "center", gap: 10, padding: "0 20px" }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <span key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c, display: "inline-block" }} />
      ))}
      {url ? (
        <div
          style={{
            marginLeft: 14,
            flex: 1,
            height: 44,
            borderRadius: 10,
            background: "#FFFFFF",
            border: "2px solid #E3E0D6",
            fontFamily: FT.mono,
            fontWeight: 700,
            fontSize: 22,
            color: COR.cinza,
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          {url}
        </div>
      ) : (
        <div style={{ marginLeft: 14, fontFamily: FT.ui, fontWeight: 800, fontSize: 26, color: COR.tinta }}>{titulo}</div>
      )}
    </div>
    <div style={{ position: "absolute", left: 0, top: 70, width: w - 6, height: h - 76, overflow: "hidden" }}>{children}</div>
  </div>
);

/** as cenas que mostram números do painel levam o selo "dados de exemplo" acima do cartão */
export const COM_SELO = ["A", "B", "C", "D", "E", "F", "G", "H"];

export const SeloFora: React.FC<{ id: string; m: "cartao" | "cheia" }> = ({ id, m }) => {
  if (!COM_SELO.includes(id)) return null;
  const topoCartao = m === "cheia" ? 250 : 256;
  return (
    <div
      style={{
        position: "absolute",
        right: 90,
        top: topoCartao - 50,
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: "#1F1E1C",
        color: "#F3F0E7",
        fontFamily: FT.mono,
        fontWeight: 700,
        fontSize: 22,
        letterSpacing: "0.12em",
        padding: "8px 14px 7px",
        borderRadius: 9,
      }}
    >
      <span style={{ width: 12, height: 12, borderRadius: 6, background: COR.ouro, display: "inline-block" }} />
      DADOS DE EXEMPLO
    </div>
  );
};
