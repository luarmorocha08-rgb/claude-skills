import React from "react";
import { Img, staticFile } from "remotion";
import { COR, FT } from "./base";
import { Estrela } from "./pixel";

/**
 * As telas do app (estilo do Claude no desktop), refeitas em HTML e em português.
 * Tamanhos pensados para o cartão de 900 px de largura.
 */

type Estilo = React.CSSProperties;

const Cursor: React.FC<{ on?: boolean; alt?: number }> = ({ on = true, alt = 28 }) => (on ? <span style={{ display: "inline-block", width: 2, height: alt, background: COR.tinta, marginLeft: 2, verticalAlign: "middle" }} /> : null);

/** cursor que pisca: liga/desliga a cada 15 frames */
export const pisca = (f: number) => Math.floor(f / 15) % 2 === 0;

const Semaforo: React.FC = () => (
  <div style={{ display: "flex", gap: 10 }}>
    {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
      <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />
    ))}
  </div>
);

const IconeLateral: React.FC = () => (
  <div style={{ width: 24, height: 20, border: `2.5px solid ${COR.cinza}`, borderRadius: 4, position: "relative" }}>
    <div style={{ position: "absolute", left: 6, top: 0, bottom: 0, width: 2.5, background: COR.cinza }} />
  </div>
);

/** a caixa de digitar do Claude: texto (ou placeholder), "+", Chat | Cowork, modelo, microfone e enviar */
export const Entrada: React.FC<{ texto?: string; placeholder?: string; cursor?: boolean; escuro?: boolean; modelo?: string; style?: Estilo }> = ({
  texto = "",
  placeholder = "Responder ao Claude…",
  cursor,
  escuro,
  modelo = "Opus 5.5",
  style,
}) => {
  const fg = escuro ? "#ECEAE4" : COR.tinta;
  const sub = escuro ? "#8D8B86" : COR.cinzaClaro;
  return (
    <div
      style={{
        background: escuro ? "#2B2A28" : "#FFFFFF",
        border: `1.5px solid ${escuro ? "#3A3936" : COR.borda}`,
        borderRadius: 22,
        padding: "20px 22px 16px",
        boxShadow: escuro ? "none" : "0 4px 14px rgba(0,0,0,0.04)",
        ...style,
      }}
    >
      <div style={{ fontFamily: FT.ui, fontSize: 26, color: texto ? fg : sub, height: 38, whiteSpace: "nowrap", overflow: "hidden" }}>
        {texto || placeholder}
        {cursor ? <Cursor alt={28} /> : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 14, fontFamily: FT.ui }}>
        <div style={{ width: 44, height: 44, border: `1.5px solid ${escuro ? "#4A4945" : COR.borda}`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, color: fg }}>+</div>
        <div style={{ display: "flex", background: escuro ? "#3A3936" : COR.claude2, borderRadius: 12, padding: 4, fontSize: 22 }}>
          <div style={{ background: escuro ? "#4A4945" : "#FFFFFF", borderRadius: 9, padding: "6px 14px", color: fg, fontWeight: 500 }}>Chat</div>
          <div style={{ padding: "6px 14px", color: sub }}>Cowork</div>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 22, color: fg, fontWeight: 500 }}>{modelo} ⌄</div>
        <div style={{ width: 44, height: 44, borderRadius: 10, background: texto ? COR.coral : "transparent", color: texto ? "#fff" : sub, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 700 }}>
          {texto ? "↑" : "⦀"}
        </div>
      </div>
    </div>
  );
};

/** janela de conversa do Claude no desktop */
export const JanelaClaude: React.FC<{ titulo: string; w: number; h: number; x?: number; y?: number; entrada?: React.ReactNode; children?: React.ReactNode; escuro?: boolean; style?: Estilo }> = ({
  titulo,
  w,
  h,
  x = 0,
  y = 0,
  entrada,
  children,
  escuro,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      background: escuro ? "#1F1E1D" : COR.claude,
      border: `1.5px solid ${escuro ? "#33322F" : COR.borda}`,
      borderRadius: 20,
      overflow: "hidden",
      boxShadow: "0 10px 30px rgba(60,45,25,0.12)",
      fontFamily: FT.ui,
      ...style,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 22, height: 74, padding: "0 24px" }}>
      <Semaforo />
      <IconeLateral />
      <div style={{ fontSize: 25, fontWeight: 500, color: escuro ? "#ECEAE4" : COR.tinta }}>{titulo} ⌄</div>
      <div style={{ flex: 1 }} />
      <div style={{ border: `1.5px solid ${escuro ? "#3A3936" : COR.borda}`, borderRadius: 10, padding: "8px 16px", fontSize: 21, fontWeight: 600, color: escuro ? "#ECEAE4" : COR.tinta, background: escuro ? "#2B2A28" : "#FFFFFF" }}>
        Compartilhar
      </div>
    </div>
    <div style={{ position: "absolute", left: 36, right: 36, top: 92 }}>{children}</div>
    {entrada ? <div style={{ position: "absolute", left: 36, right: 36, bottom: 22 }}>{entrada}</div> : null}
  </div>
);

/** resposta do Claude (serifada) */
export const MsgClaude: React.FC<{ children: React.ReactNode; escuro?: boolean; tam?: number; style?: Estilo }> = ({ children, escuro, tam = 28, style }) => (
  <div style={{ fontFamily: FT.serif, fontSize: tam, color: escuro ? "#ECEAE4" : COR.tinta, lineHeight: 1.35, marginBottom: 22, ...style }}>{children}</div>
);

/** mensagem da pessoa: balão cinza à direita */
export const MsgVoce: React.FC<{ children: React.ReactNode; escuro?: boolean; tam?: number }> = ({ children, escuro, tam = 25 }) => (
  <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 22 }}>
    <div style={{ background: escuro ? "#33322F" : COR.claude2, color: escuro ? "#ECEAE4" : COR.tinta, borderRadius: 16, padding: "14px 22px", fontFamily: FT.ui, fontSize: tam, maxWidth: "88%" }}>{children}</div>
  </div>
);

/** o asterisco girando enquanto o Claude pensa */
export const Pensando: React.FC<{ f: number; tam?: number }> = ({ f, tam = 44 }) => (
  <div style={{ position: "relative", height: tam, marginBottom: 18 }}>
    <Estrela x={tam / 2} y={tam / 2} tam={tam} giro={f * 9} />
  </div>
);

/* ---------------------------- Planilha ---------------------------- */

export const Planilha: React.FC<{ linhas: string[][]; visiveis: number; titulo?: string; style?: Estilo }> = ({ linhas, visiveis, titulo = "leads", style }) => {
  const col = [52, 300, 190, 140, 180];
  const cab = ["academia", "bairro", "dono", "agendamento"];
  return (
    <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", fontFamily: FT.ui, ...style }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 22px 6px" }}>
        <div style={{ width: 34, height: 44, background: "#1FA463", borderRadius: 4, position: "relative" }}>
          <div style={{ position: "absolute", left: 8, top: 14, width: 18, height: 20, border: "2.5px solid #fff" }} />
        </div>
        <div>
          <div style={{ fontSize: 24, color: "#1F1F1F" }}>{titulo} ☆</div>
          <div style={{ fontSize: 16, color: "#5F6368", marginTop: 2 }}>Arquivo  Editar  Ver  Inserir  Formatar  Dados  Ferramentas</div>
        </div>
      </div>
      <div style={{ height: 34, margin: "6px 16px", background: "#EDF2FA", borderRadius: 18 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 128 }}>
        {[cab, ...linhas].map((l, i) => (
          <div key={i} style={{ display: "flex", height: 36, borderBottom: "1px solid #E2E3E3", opacity: i === 0 || i <= visiveis ? 1 : 0 }}>
            {col.map((wc, j) => (
              <div
                key={j}
                style={{
                  width: wc,
                  borderRight: "1px solid #E2E3E3",
                  fontSize: j === 0 ? 16 : 19,
                  color: j === 0 ? "#5F6368" : "#1F1F1F",
                  background: j === 0 ? "#F8F9FA" : i === visiveis && i > 0 ? "#E8F0FE" : "transparent",
                  padding: "6px 8px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textAlign: j === 0 ? "center" : "left",
                  fontWeight: i === 0 && j > 0 ? 600 : 400,
                }}
              >
                {j === 0 ? i || "" : l[j - 1] ?? ""}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------------------- E-mail ---------------------------- */

export const EmailNovo: React.FC<{ assunto: string; para: string; corpo: string; cursor?: boolean; style?: Estilo }> = ({ assunto, para, corpo, cursor, style }) => (
  <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", fontFamily: FT.ui, ...style }}>
    <div style={{ background: "#F2F6FC", height: 52, display: "flex", alignItems: "center", padding: "0 24px", fontSize: 21, fontWeight: 600, color: "#1F1F1F" }}>
      {assunto}
      <div style={{ flex: 1 }} />
      <span style={{ color: "#5F6368", letterSpacing: 10 }}>– ⤢ ✕</span>
    </div>
    <div style={{ padding: "12px 24px", fontSize: 20, color: "#1F1F1F", borderBottom: "1px solid #EEE" }}>
      {para}
      <span style={{ float: "right", color: "#5F6368" }}>Cc Cco</span>
    </div>
    <div style={{ padding: "12px 24px", fontSize: 20, color: "#1F1F1F", borderBottom: "1px solid #EEE" }}>{assunto}</div>
    <div style={{ padding: "16px 24px", fontSize: 22, color: "#1F1F1F", lineHeight: 1.45, height: 150 }}>
      {corpo}
      {cursor ? <Cursor alt={24} /> : null}
    </div>
    <div style={{ position: "absolute", left: 24, bottom: 22, display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ background: "#0B57D0", color: "#fff", borderRadius: 22, padding: "10px 26px", fontSize: 20, fontWeight: 600 }}>Enviar ▾</div>
      <span style={{ color: "#5F6368", fontSize: 22, letterSpacing: 14 }}>A 📎 🔗 ☺ ▲ 🖼 🔒 ✎ ⋮</span>
    </div>
  </div>
);

/** a caixa de saída com o aviso preto "Mensagem enviada" */
export const EmailEnviado: React.FC<{ para: string; assunto: string; style?: Estilo }> = ({ para, assunto, style }) => (
  <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", fontFamily: FT.ui, ...style }}>
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 74, background: "#F8FAFD" }}>
      <div style={{ margin: "16px auto", width: 46, height: 46, borderRadius: 14, background: "#C2E7FF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>✎</div>
      {[0, 1, 2, 3, 4].map((k) => (
        <div key={k} style={{ margin: "20px auto", width: 22, height: 18, border: "2.5px solid #5F6368", borderRadius: 4 }} />
      ))}
    </div>
    <div style={{ position: "absolute", left: 90, right: 0, top: 18, fontSize: 18, color: "#5F6368" }}>☐ ▾   ↻   ⋮<span style={{ float: "right", marginRight: 24 }}>1–1 de 1</span></div>
    <div style={{ position: "absolute", left: 90, right: 20, top: 64, height: 50, display: "flex", alignItems: "center", gap: 18, borderBottom: "1px solid #EEE", fontSize: 19, color: "#1F1F1F" }}>
      <span>☐ ☆</span>
      <span style={{ width: 150 }}>Para: {para}</span>
      <span style={{ fontWeight: 600 }}>{assunto}</span>
      <span style={{ color: "#5F6368", whiteSpace: "nowrap", overflow: "hidden" }}>– Oi, Marcos! Vi que…</span>
    </div>
  </div>
);

export const Aviso: React.FC<{ texto: string; style?: Estilo }> = ({ texto, style }) => (
  <div style={{ position: "absolute", background: "#303030", color: "#fff", borderRadius: 8, padding: "14px 22px", fontFamily: FT.ui, fontSize: 19, display: "flex", gap: 26, boxShadow: "0 6px 16px rgba(0,0,0,0.3)", ...style }}>
    {texto}
    <span style={{ color: "#A8C7FA", fontWeight: 600 }}>Desfazer</span>
    <span style={{ color: "#A8C7FA", fontWeight: 600 }}>Ver mensagem</span>
    <span>✕</span>
  </div>
);

/* ---------------------------- Uso ---------------------------- */

const Barra: React.FC<{ rotulo: string; pct: number; sub: string; cheio: number }> = ({ rotulo, pct, sub, cheio }) => (
  <div style={{ marginBottom: 26 }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 25, color: "#ECEAE4" }}>
      <span>{rotulo}</span>
      <span style={{ color: "#8D8B86", fontSize: 21 }}>{Math.round(pct * cheio)}% usado</span>
    </div>
    <div style={{ height: 10, background: "#3A3936", borderRadius: 5, marginTop: 12 }}>
      <div style={{ width: `${pct * cheio}%`, height: "100%", background: "#4C8DF6", borderRadius: 5 }} />
    </div>
    <div style={{ fontSize: 19, color: "#8D8B86", marginTop: 10 }}>{sub}</div>
  </div>
);

export const PainelUso: React.FC<{ cheio: number; style?: Estilo }> = ({ cheio, style }) => (
  <div style={{ position: "absolute", inset: 0, background: "#1E1E1D", fontFamily: FT.ui, padding: "28px 44px", ...style }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, color: "#ECEAE4", marginBottom: 24 }}>
      <span>Uso</span>
      <span style={{ color: "#8D8B86", fontSize: 24 }}>📊 ⚙</span>
    </div>
    <Barra rotulo="Limite da sessão" pct={46} sub="Reinicia em 54 min" cheio={cheio} />
    <Barra rotulo="Semanal" pct={27} sub="Reinicia qua, 3:00" cheio={cheio} />
    <Barra rotulo="Semanal · Fable" pct={85} sub="Reinicia qua, 3:00" cheio={cheio} />
  </div>
);

/* ---------------------------- Início do Claude ---------------------------- */

export const InicioClaude: React.FC<{ texto: string; cursor?: boolean; style?: Estilo }> = ({ texto, cursor, style }) => (
  <div style={{ position: "absolute", inset: 0, background: COR.claude, fontFamily: FT.ui, ...style }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
      <div style={{ position: "relative", width: 52, height: 52 }}>
        <Estrela x={26} y={26} tam={50} />
      </div>
      <div style={{ fontFamily: FT.serif, fontSize: 54, color: COR.tinta }}>Boa tarde, Kaio</div>
    </div>
    <Entrada texto={texto} cursor={cursor} placeholder="Como posso ajudar hoje?" style={{ position: "absolute", left: 60, right: 60, top: 180 }} />
  </div>
);

/* ---------------------------- o painel (dashboard) ---------------------------- */

export type AbaPainel = "tarefas" | "mensagens" | "musica";
const ABAS: [AbaPainel | "agenda" | "clima", string][] = [
  ["tarefas", "Tarefas"],
  ["mensagens", "Mensagens"],
  ["agenda", "Agenda"],
  ["clima", "Clima"],
  ["musica", "Música"],
];

const Check: React.FC<{ feito?: boolean }> = ({ feito }) => (
  <div style={{ width: 28, height: 28, borderRadius: 7, border: feito ? "none" : "2px solid #6B6A66", background: feito ? "#2FBF5B" : "transparent", color: "#fff", fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    {feito ? "✓" : ""}
  </div>
);

const App: React.FC<{ cor: string; letra: string }> = ({ cor, letra }) => (
  <div style={{ width: 40, height: 40, borderRadius: 10, background: cor, color: "#fff", fontWeight: 800, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{letra}</div>
);

export const Painel: React.FC<{ aba: AbaPainel; marcadas?: number; responder?: boolean; tocando?: number; style?: Estilo }> = ({ aba, marcadas = 0, responder, tocando = 0, style }) => {
  const tarefas = ["Responder o Marcos da Ferro Forte", "Aprovar o lote 2 da abordagem", "Mandar o preço pra Dani"];
  const msgs: [string, string, string, string, string][] = [
    ["#EA4335", "M", "Marcos · Ferro Forte", "Gmail", "Terça às 10h dá certo?"],
    ["#EA4335", "M", "Dani · Box Barra Funda", "Gmail", "Quanto fica a implantação?"],
    ["#4A154B", "#", "Sam", "Slack", "#estúdio aprova o lote 2?"],
    ["#25D366", "✆", "Mãe", "WhatsApp", "Me liga quando puder"],
  ];
  return (
    <div style={{ position: "absolute", inset: 0, background: "#1A1A19", fontFamily: FT.ui, color: "#ECEAE4", padding: "34px 40px", ...style }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, fontWeight: 600 }}>
        <span>Painel</span>
        <span style={{ color: "#8D8B86", fontSize: 26 }}>⤢ ✕</span>
      </div>
      <div style={{ display: "flex", gap: 26, marginTop: 30, fontSize: 23, color: "#8D8B86" }}>
        {ABAS.map(([id, nome], i) => (
          <span key={id} style={{ color: id === aba ? "#ECEAE4" : "#8D8B86", borderBottom: id === aba ? "3px solid #ECEAE4" : "3px solid transparent", paddingBottom: 8 }}>
            {nome} <span style={{ fontSize: 17, opacity: 0.6 }}>{i + 1}</span>
          </span>
        ))}
      </div>
      {aba === "tarefas" ? (
        <div style={{ marginTop: 34 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 22, color: "#8D8B86" }}>
            Nova tarefa
            <div style={{ flex: 1, border: "1.5px solid #3A3936", borderRadius: 10, padding: "12px 16px", fontSize: 21 }}>Escreva uma tarefa e aperte Enter</div>
          </div>
          {tarefas.map((t, i) => (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 26, marginTop: 30 }}>
              <Check feito={i < marcadas} />
              <span style={{ textDecoration: i < marcadas ? "line-through" : "none", color: i < marcadas ? "#6B6A66" : "#ECEAE4" }}>{t}</span>
            </div>
          ))}
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 26, marginTop: 30 }}>
            <Check feito />
            <span style={{ textDecoration: "line-through", color: "#6B6A66" }}>Tirar os repetidos do leads.csv</span>
          </div>
          <div style={{ fontSize: 19, color: "#6B6A66", marginTop: 30 }}>{3 - marcadas} abertas · {1 + marcadas} feitas</div>
        </div>
      ) : aba === "mensagens" ? (
        <div style={{ marginTop: 30 }}>
          {msgs.map(([cor, letra, quem, app, texto], i) => (
            <div key={quem} style={{ display: "flex", gap: 18, marginBottom: 28 }}>
              <App cor={cor} letra={letra} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 600 }}>
                  {quem} <span style={{ fontSize: 18, color: "#8D8B86", fontWeight: 400 }}>{app}</span>
                </div>
                <div style={{ fontSize: 22, color: "#BDBBB5", marginTop: 4 }}>{texto}</div>
                {responder && i === 0 ? (
                  <div style={{ marginTop: 12, border: "2px solid #4C8DF6", borderRadius: 10, padding: "10px 14px", fontSize: 20, color: "#8D8B86" }}>Escreva a resposta e aperte Enter</div>
                ) : null}
              </div>
              <div style={{ alignSelf: "flex-start", border: "1.5px solid #3A3936", borderRadius: 10, padding: "8px 16px", fontSize: 19 }}>Responder</div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ marginTop: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 19, color: "#2FBF5B" }}>● Tocando agora</div>
          <div style={{ display: "flex", gap: 22, marginTop: 22, alignItems: "center" }}>
            <div style={{ width: 120, height: 120, borderRadius: 14, background: "linear-gradient(135deg, #2B5876, #4E4376)" }} />
            <div>
              <div style={{ fontSize: 32, fontWeight: 700 }}>Deep Focus</div>
              <div style={{ fontSize: 21, color: "#8D8B86", marginTop: 6 }}>Playlist do Spotify</div>
            </div>
          </div>
          <div style={{ height: 8, background: "#3A3936", borderRadius: 4, marginTop: 40 }}>
            <div style={{ width: `${30 + tocando * 30}%`, height: "100%", background: "#ECEAE4", borderRadius: 4 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 60, fontSize: 40, marginTop: 30 }}>
            <span>⏮</span>
            <span>⏸</span>
            <span>⏭</span>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------------------- o CTA ---------------------------- */

const Bolinha: React.FC<{ n: string }> = ({ n }) => (
  <div style={{ width: 40, height: 40, borderRadius: 20, background: COR.coral, color: "#fff", fontFamily: FT.ui, fontWeight: 700, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n}</div>
);

/**
 * O card do CTA: 1 Seguir (com a foto do perfil em pixel) e 2 Comenta (a palavra sendo digitada).
 * `avatar` = caminho em public/ da foto em pixel (perfil_pixel.py), mostrada com image-rendering: pixelated.
 */
export const CardCTA: React.FC<{
  seguindo: boolean;
  comentario: string;
  foco: boolean;
  cursor?: boolean;
  avatar: string;
  usuario?: string;
  rodape: string;
  style?: Estilo;
}> = ({ seguindo, comentario, foco, cursor, avatar, usuario = "@kaiooliveira.ia", rodape, style }) => (
  <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", fontFamily: FT.ui, padding: "56px 56px 36px", ...style }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <Bolinha n="1" />
      <div style={{ width: 132, height: 132, borderRadius: 66, overflow: "hidden", border: "4px solid #FFFFFF", boxShadow: `0 0 0 4px ${COR.verde}`, position: "relative", flexShrink: 0 }}>
        <Img src={staticFile(avatar)} style={{ width: "100%", height: "100%", imageRendering: "pixelated", display: "block" }} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: COR.tinta, lineHeight: 1.05 }}>Seguir</div>
        <div style={{ fontSize: 23, color: COR.cinza }}>{usuario}</div>
      </div>
      <div
        style={{
          background: seguindo ? "#EFEFEF" : "#0095F6",
          color: seguindo ? COR.tinta : "#FFFFFF",
          borderRadius: 12,
          padding: "14px 30px",
          fontSize: 24,
          fontWeight: 700,
        }}
      >
        {seguindo ? "Seguindo" : "Seguir"}
      </div>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 34 }}>
      <Bolinha n="2" />
      <div style={{ fontSize: 40, fontWeight: 800, color: COR.tinta }}>Comenta</div>
      <div
        style={{
          flex: 1,
          border: `3px solid ${foco ? COR.verdeTexto : "#DBDBDB"}`,
          borderRadius: 14,
          padding: "12px 20px",
          fontSize: comentario ? 40 : 24,
          fontWeight: comentario ? 800 : 400,
          color: comentario ? COR.tinta : COR.cinzaClaro,
          height: 76,
          display: "flex",
          alignItems: "center",
        }}
      >
        {comentario || "Adicione um comentário…"}
        {cursor ? <Cursor alt={38} /> : null}
      </div>
    </div>
    <div style={{ marginTop: 28, textAlign: "center", fontSize: 22, color: COR.cinza, fontWeight: 600 }}>➤ {rodape}</div>
  </div>
);
