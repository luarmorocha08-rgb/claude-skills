import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, digita, estala, lerp, rev, sai } from "../base";
import { Caranguejo } from "../pixel";
import { AbaPainel, Entrada, JanelaClaude, MsgClaude, MsgVoce, Painel, pisca } from "../ui";
import { Hud } from "./CenaP";

/**
 * Q · "Dá pra ter um painel embutido com lista de tarefas, mensagens pra responder ou o que quiser."
 * (tela cheia) O chat escuro com o HUD; "Mostra meu painel" é digitado e, em "embutido", o painel
 * toma a janela. O cursor marca uma tarefa em "tarefas", passa para Mensagens e clica em Responder
 * em "responder", e em "quiser" a aba Música começa a tocar.
 */
const T = cena("i1");
const DIGITA_FIM = T.quando("i1", "painel") + 2;
const PAINEL = T.quando("i1", "embutido") - 2;
const MARCA = T.quando("i1", "tarefas") + 2;
const MENSAGENS = T.quando("i1", "mensagens") - 2;
const RESPONDE = T.quando("i1", "responder") + 2;
const MUSICA = T.quando("i1", "quiser") - 4;

/** a setinha do mouse */
const Seta: React.FC<{ x: number; y: number; clique: number }> = ({ x, y, clique }) => (
  <svg width={44} height={56} viewBox="0 0 22 28" style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - 0.15 * clique})`, transformOrigin: "0 0" }}>
    <path d="M1 1 L1 22 L7 17 L11 26 L15 24 L11 15 L19 15 Z" fill="#FFFFFF" stroke="#111" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

/** onde a seta está em cada momento: [frame, x, y] */
const ROTA: [number, number, number][] = [
  [PAINEL, 600, 900],
  [MARCA - 6, 64, 282],
  [MARCA + 4, 64, 282],
  [MENSAGENS - 6, 226, 128],
  [MENSAGENS + 4, 226, 128],
  [RESPONDE - 6, 772, 202],
  [RESPONDE + 6, 772, 202],
  [MUSICA - 6, 596, 128],
  [MUSICA + 30, 596, 128],
];

const seta = (f: number) => {
  for (let i = 0; i < ROTA.length - 1; i++) {
    const [f0, x0, y0] = ROTA[i];
    const [f1, x1, y1] = ROTA[i + 1];
    if (f >= f0 && f < f1) {
      const t = sai(rev(f, f0, f1 - f0));
      return [lerp(x0, x1, t), lerp(y0, y1, t)];
    }
  }
  const u = ROTA[ROTA.length - 1];
  return [u[1], u[2]];
};

const cliques = [MARCA, MENSAGENS, RESPONDE, MUSICA];

export const CenaQ: React.FC = () => {
  const f = useCurrentFrame();
  if (f < PAINEL) {
    return (
      <AbsoluteFill style={{ background: "#121211" }}>
        <JanelaClaude titulo="Academias SP" x={16} y={16} w={868} h={1058} escuro entrada={<Entrada escuro texto={digita("Mostra meu painel", f, 0, DIGITA_FIM)} cursor={pisca(f) || f < DIGITA_FIM} />}>
          <MsgVoce escuro>Me ajuda a vender agendamento online pra academias de SP</MsgVoce>
          <MsgClaude escuro>Bora. Começo com uma lista de academias.</MsgClaude>
          <MsgVoce escuro>Acha 40 academias em SP sem agendamento online</MsgVoce>
          <MsgClaude escuro>Achei 40. Tão na planilha Leads.</MsgClaude>
          <MsgVoce escuro>Escreve um e-mail curto pra cada uma</MsgVoce>
          <MsgClaude escuro>Pronto. 40 e-mails rascunhados.</MsgClaude>
          <Hud placar={25} />
          <div style={{ display: "inline-block", background: "#2B2A28", border: "1.5px solid #3A3936", borderRadius: 12, padding: "10px 16px", color: "#ECEAE4", fontSize: 21 }}>▦ Painel · 4 mensagens pra responder</div>
        </JanelaClaude>
        <Caranguejo x={810} y={898} cel={7} feliz />
      </AbsoluteFill>
    );
  }
  const aba: AbaPainel = f >= MUSICA ? "musica" : f >= MENSAGENS ? "mensagens" : "tarefas";
  const [sx, sy] = seta(f);
  const clique = Math.max(...cliques.map((c) => (f >= c && f < c + 5 ? 1 - (f - c) / 5 : 0)));
  const entra = estala(rev(f, PAINEL, 7));
  return (
    <AbsoluteFill style={{ background: "#121211" }}>
      <div style={{ position: "absolute", inset: 16, borderRadius: 20, overflow: "hidden", border: "1.5px solid #33322F", transform: `scale(${0.9 + 0.1 * entra})` }}>
        <Painel aba={aba} marcadas={f >= MARCA ? 1 : 0} responder={f >= RESPONDE} tocando={rev(f, MUSICA, 60)} />
      </div>
      <Seta x={sx} y={sy} clique={clique} />
    </AbsoluteFill>
  );
};
