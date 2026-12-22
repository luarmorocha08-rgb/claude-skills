import React from "react";
import { COR, FT, clamp, estala, lerp, rev, sai } from "./base";
import { Px, Q, Sprite, celulas } from "./pixel";

/**
 * Peças do reel ATENDIMENTO (@ramosraul.ia). Tudo em tela cheia (cartão 900 × 1090).
 * Conversas são SIMULAÇÃO: nomes e números fictícios, sem logo de terceiros.
 */
type Estilo = React.CSSProperties;
export const CARD = { w: 900, h: 1090 };
export const VERDE_CHAT = "#D9FDD3";

/** entra estalando a partir do frame `ini` (0→1, passando do alvo) */
export const pula = (f: number, ini: number, dur = 8) => {
  const k = rev(f, ini, dur);
  return k <= 0 ? 0 : estala(k);
};

/** o selo "SIMULAÇÃO" no alto do cartão (as conversas não são reais) */
export const Selo: React.FC = () => (
  <div style={{ position: "absolute", right: 26, top: 24, background: "#1F1E1C", color: "#F3F0E7", fontFamily: FT.mono, fontWeight: 700, fontSize: 20, letterSpacing: "0.14em", padding: "8px 14px", borderRadius: 8, zIndex: 50 }}>
    SIMULAÇÃO
  </div>
);

/** relógio digital grande (fonte Jersey), com o rótulo NOITE/MANHÃ */
export const Relogio: React.FC<{ hora: string; rotulo: string; x: number; y: number; tam?: number; noite?: boolean; s?: number }> = ({ hora, rotulo, x, y, tam = 200, noite = true, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, textAlign: "center" }}>
    <div
      style={{
        fontFamily: FT.jersey,
        fontSize: tam,
        lineHeight: 0.9,
        color: noite ? "#FFE29A" : "#1F1E1C",
        background: noite ? "#14233A" : "#FFFFFF",
        border: `8px solid ${noite ? "#0A1424" : "#1F1E1C"}`,
        padding: "10px 40px 4px",
        borderRadius: 18,
        boxShadow: noite ? "0 0 40px rgba(255,210,120,0.35)" : "0 12px 30px rgba(0,0,0,0.15)",
        letterSpacing: "0.04em",
      }}
    >
      {hora}
    </div>
    <div style={{ marginTop: 14, fontFamily: FT.mono, fontWeight: 700, fontSize: 30, letterSpacing: "0.2em", color: noite ? "#CFE0FF" : COR.tinta }}>{rotulo}</div>
  </div>
);

/** hora "HH:MM" a partir de minutos (aceita passar da meia-noite) */
export const hhmm = (m: number) => {
  const v = ((Math.round(m) % 1440) + 1440) % 1440;
  return `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
};

/* ---------------------------- o celular com a conversa ---------------------------- */

export type Msg = { lado: "in" | "out"; texto: React.ReactNode; hora: string; tag?: string; ini: number; lido?: boolean };

/** um balão de conversa (estilo app de mensagens genérico), entra estalando em `ini` */
export const Bolha: React.FC<{ m: Msg; f: number; tam?: number }> = ({ m, f, tam = 30 }) => {
  const k = pula(f, m.ini, 7);
  if (k <= 0) return null;
  const out = m.lado === "out";
  return (
    <div style={{ alignSelf: out ? "flex-end" : "flex-start", maxWidth: "82%", transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: out ? "100% 100%" : "0 100%", opacity: clamp(k * 2) }}>
      <div
        style={{
          background: out ? VERDE_CHAT : "#FFFFFF",
          borderRadius: 22,
          borderBottomRightRadius: out ? 6 : 22,
          borderBottomLeftRadius: out ? 22 : 6,
          padding: "14px 20px 10px",
          fontFamily: FT.ui,
          fontSize: tam,
          lineHeight: 1.25,
          color: "#111B21",
          boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
        }}
      >
        {m.tag ? <div style={{ fontFamily: FT.mono, fontWeight: 700, fontSize: tam * 0.62, letterSpacing: "0.1em", color: "#0F8048", marginBottom: 4 }}>{m.tag}</div> : null}
        {m.texto}
        <div style={{ textAlign: "right", fontSize: tam * 0.62, color: "#667781", marginTop: 4 }}>
          {m.hora}
          {out ? <span style={{ color: m.lido === false ? "#8696A0" : "#53BDEB", marginLeft: 8, fontWeight: 700 }}>✓✓</span> : null}
        </div>
      </div>
    </div>
  );
};

/** a tela do celular: cabeçalho com nome e status, e as mensagens empilhadas por baixo */
export const Conversa: React.FC<{ nome: string; status: string; msgs: Msg[]; f: number; x?: number; y?: number; w?: number; h?: number; inicial?: string; corAv?: string; tam?: number; extra?: React.ReactNode }> = ({
  nome,
  status,
  msgs,
  f,
  x = 90,
  y = 150,
  w = 720,
  h = 820,
  inicial,
  corAv = "#3B8B6E",
  tam = 30,
  extra,
}) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 54, background: "#1C1C1E", padding: 16, boxShadow: "0 30px 60px rgba(30,20,10,0.25)" }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 40, overflow: "hidden", background: "#EFE7DD", display: "flex", flexDirection: "column" }}>
      <div style={{ height: 120, flex: "none", background: "#F0F2F5", display: "flex", alignItems: "center", gap: 18, padding: "18px 26px 0", borderBottom: "1px solid #DADDE1" }}>
        <div style={{ fontFamily: FT.ui, fontSize: 40, color: "#54656F" }}>‹</div>
        <div style={{ width: 64, height: 64, borderRadius: 32, background: corAv, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FT.ui, fontWeight: 800, fontSize: 30 }}>{inicial ?? nome[0]}</div>
        <div>
          <div style={{ fontFamily: FT.ui, fontWeight: 700, fontSize: 30, color: "#111B21" }}>{nome}</div>
          <div style={{ fontFamily: FT.ui, fontSize: 22, color: "#667781" }}>{status}</div>
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 14, padding: "20px 22px 26px", overflow: "hidden" }}>
        {msgs.map((m, i) => (
          <Bolha key={i} m={m} f={f} tam={tam} />
        ))}
        {extra}
      </div>
    </div>
  </div>
);

/** "digitando…" (três pontinhos) */
export const Digitando: React.FC<{ f: number; ini: number; fim: number }> = ({ f, ini, fim }) =>
  f >= ini && f < fim ? (
    <div style={{ alignSelf: "flex-start", background: "#FFFFFF", borderRadius: 22, padding: "16px 22px", display: "flex", gap: 8 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: "#8696A0", opacity: 0.4 + 0.6 * (Math.floor(f / 4 + i) % 3 === 0 ? 1 : 0) }} />
      ))}
    </div>
  ) : null;

/* ---------------------------- etiquetas, carimbo, marca ---------------------------- */

export const Etiqueta: React.FC<{ texto: string; x: number; y: number; f: number; ini: number; cor?: string; fundo?: string; tam?: number }> = ({ texto, x, y, f, ini, cor = "#FFFFFF", fundo = COR.chip, tam = 34 }) => {
  const k = pula(f, ini);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${k})`, background: fundo, color: cor, fontFamily: FT.mono, fontWeight: 700, fontSize: tam, letterSpacing: "0.1em", padding: `${tam * 0.4}px ${tam * 0.6}px`, borderRadius: 12, whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(0,0,0,0.18)" }}>
      {texto}
    </div>
  );
};

export const Carimbo: React.FC<{ texto: string; f: number; ini: number; x: number; y: number; tam?: number; cor?: string; giro?: number }> = ({ texto, f, ini, x, y, tam = 110, cor = "#E0352B", giro = -9 }) => {
  const k = rev(f, ini, 7);
  if (k <= 0) return null;
  const s = lerp(2.2, 1, sai(k));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${giro}deg) scale(${s})`, opacity: clamp(k * 3), border: `10px solid ${cor}`, color: cor, fontFamily: FT.mono, fontWeight: 700, fontSize: tam, letterSpacing: "0.08em", padding: "10px 36px", borderRadius: 14, background: "rgba(255,255,255,0.86)" }}>
      {texto}
    </div>
  );
};

export const Marca: React.FC<{ ok: boolean; x: number; y: number; d?: number; f: number; ini: number }> = ({ ok, x, y, d = 150, f, ini }) => {
  const k = pula(f, ini, 9);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d, background: ok ? "#1FA855" : "#E0352B", color: "#fff", fontFamily: FT.ui, fontWeight: 900, fontSize: d * 0.62, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})`, boxShadow: "0 10px 24px rgba(0,0,0,0.2)" }}>
      {ok ? "✓" : "✕"}
    </div>
  );
};

/* ---------------------------- pixel: a assistente, o dono e o quarto ---------------------------- */

/** a assistente de IA: um balãozinho de conversa com rosto, em pixel */
const ASSIST = [
  "..gggggggggg..",
  ".gGGGGGGGGGGg.",
  "gGGGGGGGGGGGGg",
  "gGGwwGGGGwwGGg",
  "gGGwkGGGGwkGGg",
  "gGGGGGGGGGGGGg",
  "gGGGGkkkkGGGGg",
  ".gGGGGGGGGGGg.",
  "..gggggggggg..",
  "...gg.........",
  "..gg..........",
];
export const Assistente: React.FC<{ x: number; y: number; cel?: number; f: number; pisca?: boolean }> = ({ x, y, cel = 12, f }) => {
  const olhoFechado = f % 70 < 4;
  const mapa = olhoFechado ? ASSIST.map((l, i) => (i === 3 || i === 4 ? (i === 4 ? "gGGkkGGGGkkGGg" : "gGGGGGGGGGGGGg") : l)) : ASSIST;
  return <Sprite mapa={mapa} cores={{ g: "#0F8048", G: "#3FD98A", w: "#FFFFFF", k: "#0B3B22" }} cel={cel} x={x} y={y + Math.sin(f * 0.15) * 6} />;
};

/** o dono do negócio (técnico de ar-condicionado), em pixel; `dormindo` = deitado */
const DONO = ["..hhhh..", ".hhhhhh.", ".hsssss.", ".sesses.", "..ssss..", "..smms..", ".oooooo.", "oooooooo", "sooooooo", "sooooooo", ".oooooo.", ".pp..pp.", ".pp..pp.", ".kk..kk."];
export const Dono: React.FC<{ x: number; y: number; cel?: number; feliz?: boolean }> = ({ x, y, cel = 10, feliz }) => (
  <Sprite mapa={DONO.map((l) => (feliz ? l.replace("smms", "smms") : l))} cores={{ h: "#1A120C", s: "#8D5A3B", e: "#1B1A19", m: feliz ? "#5A2A20" : "#8D5A3B", o: "#F08A24", p: "#354052", k: "#222" }} cel={cel} x={x} y={y} />
);

/** o quarto à noite: cama com o dono dormindo, criado-mudo com o celular (aceso ou não) */
export const Quarto: React.FC<{ f: number; celularAceso: number; dia?: number }> = ({ f, celularAceso, dia = 0 }) => {
  const A = 182;
  const parede = dia > 0.5 ? "#F4E3BF" : "#1E2A4A";
  return (
    <Px w={150} h={A} cel={6}>
      <Q x={0} y={0} w={150} h={A} c={parede} />
      {/* janela com lua (ou sol) */}
      <Q x={14} y={20} w={40} h={34} c="#5A4030" />
      <Q x={16} y={22} w={36} h={30} c={dia > 0.5 ? "#BFE6F2" : "#0B1A33"} />
      <Q x={33} y={22} w={2} h={30} c="#5A4030" />
      {dia > 0.5 ? <Q x={40} y={27} w={7} h={7} c="#FFD166" /> : <Q x={40} y={27} w={6} h={6} c="#F4F1DE" />}
      {dia > 0.5 ? null : [3, 9, 22, 28].map((sx, i) => <Q key={i} x={16 + sx} y={25 + (i % 2) * 12} c="#FFFFFF" o={0.5 + 0.5 * ((Math.floor(f / 9) + i) % 2)} />)}
      {/* chão */}
      <Q x={0} y={A - 40} w={150} h={40} c={dia > 0.5 ? "#C98B4E" : "#2A2238"} />
      {/* cama */}
      <Q x={30} y={A - 70} w={8} h={34} c="#5B3D2B" />
      <Q x={30} y={A - 56} w={96} h={14} c="#5B3D2B" />
      <Q x={36} y={A - 62} w={90} h={8} c="#F1F1F1" />
      <Q x={40} y={A - 68} w={18} h={7} c="#FFFFFF" />
      {/* o dono deitado: cabeça no travesseiro, cobertor por cima */}
      <Q x={44} y={A - 74} w={10} h={9} c="#8D5A3B" />
      <Q x={44} y={A - 75} w={10} h={3} c="#1A120C" />
      <Q x={54} y={A - 70} w={72} h={9} c="#E0663F" />
      <Q x={54} y={A - 70} w={72} h={2} c="#F08A5D" />
      {/* criado-mudo e o celular */}
      <Q x={128} y={A - 62} w={18} h={22} c="#8A6A4F" />
      <Q x={131} y={A - 65} w={10} h={3} c="#111" />
      <Q x={132} y={A - 65} w={8} h={2} c="#3FD98A" o={celularAceso} />
    </Px>
  );
};

/** "Z" subindo de quem dorme */
export const Zs: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <>
    {[0, 1, 2].map((i) => {
      const ph = ((f / 40 + i / 3) % 1);
      return (
        <div key={i} style={{ position: "absolute", left: x + ph * 70, top: y - ph * 120, fontFamily: FT.jersey, fontSize: 40 + ph * 40, color: "#CFE0FF", opacity: Math.sin(ph * Math.PI) }}>
          Z
        </div>
      );
    })}
  </>
);

/** brilho do celular (um círculo verde pulsando) em px do cartão */
export const Brilho: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) =>
  k > 0 ? <div style={{ position: "absolute", left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: 240, background: "radial-gradient(circle, rgba(63,217,138,0.55) 0%, rgba(63,217,138,0) 70%)", opacity: k }} /> : null;

/** o card do resumo que a assistente entrega ao dono */
export const Resumo: React.FC<{ f: number; ini: number; linhasIni: number[] }> = ({ f, ini, linhasIni }) => {
  const k = pula(f, ini, 9);
  if (k <= 0) return null;
  const linhas: [string, string][] = [
    ["Cliente", "Lucas"],
    ["Problema", "Split 12 mil não gela"],
    ["Bairro", "Jardim América"],
    ["Horário", "Amanhã, 8h30"],
  ];
  return (
    <div style={{ position: "absolute", left: 70, top: 230, width: 760, transform: `scale(${0.7 + 0.3 * k})`, opacity: clamp(k * 2), background: "#FFFFFF", borderRadius: 34, padding: "40px 44px", boxShadow: "0 24px 60px rgba(30,20,10,0.18)", fontFamily: FT.ui }}>
      <div style={{ fontFamily: FT.mono, fontWeight: 700, fontSize: 24, letterSpacing: "0.16em", color: "#0F8048" }}>RESUMO DA ASSISTENTE</div>
      <div style={{ fontSize: 46, fontWeight: 800, color: COR.tinta, margin: "8px 0 22px" }}>Novo cliente agendado</div>
      {linhas.map(([a, b], i) => (
        <div key={a} style={{ display: "flex", justifyContent: "space-between", fontSize: 34, padding: "16px 0", borderTop: `2px solid ${COR.borda}`, opacity: clamp((f - (linhasIni[i] ?? 0)) / 5), transform: `translateX(${(1 - clamp((f - (linhasIni[i] ?? 0)) / 6)) * 30}px)` }}>
          <span style={{ color: COR.cinza }}>{a}</span>
          <b style={{ color: COR.tinta }}>{b}</b>
        </div>
      ))}
      <div style={{ marginTop: 18, fontSize: 28, background: "#E8FFF4", color: "#0F5132", borderRadius: 14, padding: "14px 18px", fontWeight: 600 }}>Aguardando a sua confirmação</div>
    </div>
  );
};

/** o card do CTA (molde CardCTA do kit, sem foto: o perfil é do @ramosraul.ia) */
export const CardCTA2: React.FC<{ seguindo: boolean; comentario: string; cursor?: boolean; rodape: string }> = ({ seguindo, comentario, cursor, rodape }) => (
  <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", fontFamily: FT.ui, padding: "56px 56px 36px" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <Bolinha n="1" />
      <div style={{ width: 132, height: 132, borderRadius: 66, border: "4px solid #FFFFFF", boxShadow: `0 0 0 4px ${COR.verde}`, background: "#1F1E1C", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Px w={10} h={10} cel={7}>
          {celulas(["...hhhh...", "..hhhhhh..", "..ssssss..", "..sesses..", "...ssss...", "....ss....", ".oooooooo.", "oooooooooo", "oooooooooo", "oooooooooo"], { h: "#E9E4D8", s: "#E9E4D8", e: "#1F1E1C", o: "#3FD98A" })}
        </Px>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: COR.tinta, lineHeight: 1.05 }}>Seguir</div>
        <div style={{ fontSize: 23, color: COR.cinza }}>@ramosraul.ia</div>
      </div>
      <div style={{ background: seguindo ? "#EFEFEF" : "#0095F6", color: seguindo ? COR.tinta : "#FFFFFF", borderRadius: 12, padding: "14px 30px", fontSize: 24, fontWeight: 700 }}>{seguindo ? "Seguindo" : "Seguir"}</div>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 34 }}>
      <Bolinha n="2" />
      <div style={{ fontSize: 40, fontWeight: 800, color: COR.tinta }}>Comenta</div>
      <div style={{ flex: 1, border: `3px solid ${COR.verdeTexto}`, borderRadius: 14, padding: "12px 20px", fontSize: comentario ? 34 : 24, fontWeight: comentario ? 800 : 400, color: comentario ? COR.tinta : COR.cinzaClaro, height: 76, display: "flex", alignItems: "center", whiteSpace: "nowrap", overflow: "hidden" }}>
        {comentario || "Adicione um comentário…"}
        {cursor ? <span style={{ display: "inline-block", width: 3, height: 38, background: COR.tinta, marginLeft: 3 }} /> : null}
      </div>
    </div>
    <div style={{ marginTop: 28, textAlign: "center", fontSize: 22, color: COR.cinza, fontWeight: 600 }}>➤ {rodape}</div>
  </div>
);
const Bolinha: React.FC<{ n: string }> = ({ n }) => (
  <div style={{ width: 40, height: 40, borderRadius: 20, background: COR.coral, color: "#fff", fontFamily: FT.ui, fontWeight: 700, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n}</div>
);

export const Fundo2: React.FC<{ cor?: string; children?: React.ReactNode; style?: Estilo }> = ({ cor = "#F6EEE2", children, style }) => (
  <div style={{ position: "absolute", inset: 0, background: cor, ...style }}>{children}</div>
);
