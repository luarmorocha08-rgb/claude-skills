import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, digita, estala, lerp, rev, sai } from "../base";
import { Caranguejo, ENVELOPE, Sprite } from "../pixel";
import { Entrada, JanelaClaude, MsgClaude, MsgVoce, Pensando, pisca } from "../ui";

/**
 * G · "porque agora um chat do Claude fala com outro chat do Claude."   (tela cheia)
 * Duas janelas do Claude, uma em cima da outra. Na de cima (Prospecção) a pessoa digita "Avisa o
 * @Abordagem..." e manda em "fala"; o carteiro voa com o envelope até a de baixo, que recebe a
 * mensagem em "outro" e responde no último "Claude".
 */
const T = cena("c3");
const PEDIDO = "Avisa o @Abordagem que os 40 leads tão prontos";
const ENVIA = T.quando("c3", "fala") - 2;
const CHEGA = T.quando("c3", "outro") - 1;
const RESPONDE = T.dur - 16;

const Recebido: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, border: `1.5px solid ${COR.borda}`, background: "#FFFFFF", borderRadius: 14, padding: "12px 18px", fontFamily: FT.ui, fontSize: 23, color: COR.tinta, marginBottom: 22, transform: `scale(${s})`, transformOrigin: "0% 50%" }}>
    <span style={{ fontSize: 22 }}>💬</span> Mensagem do Prospecção: <b>40 leads prontos</b>
  </div>
);

export const CenaG: React.FC = () => {
  const f = useCurrentFrame();
  const enviado = f >= ENVIA;
  const texto = enviado ? "" : digita(PEDIDO, f, 2, ENVIA - 6);
  const voo = sai(rev(f, ENVIA + 3, CHEGA - ENVIA - 1));
  const chegou = estala(rev(f, CHEGA, 6));
  return (
    <AbsoluteFill style={{ background: "#DED7CA" }}>
      <JanelaClaude titulo="Prospecção" x={16} y={16} w={868} h={520} entrada={<Entrada texto={texto} cursor={!enviado && pisca(f)} />}>
        <MsgClaude>Achei 40 academias sem agendamento online.</MsgClaude>
        {enviado ? <MsgVoce>{PEDIDO}</MsgVoce> : null}
        {enviado && f < ENVIA + 9 ? <Pensando f={f} /> : null}
        {f >= ENVIA + 9 ? <MsgClaude>Mandei pro Abordagem. ✓</MsgClaude> : null}
      </JanelaClaude>
      <JanelaClaude titulo="Abordagem" x={16} y={556} w={868} h={518} entrada={<Entrada />}>
        {chegou > 0 ? <Recebido s={chegou} /> : null}
        {f >= RESPONDE ? <MsgClaude>Deixa comigo. Começo a abordagem agora.</MsgClaude> : f >= CHEGA + 4 ? <Pensando f={f} /> : null}
      </JanelaClaude>
      {/* o carteiro levando o envelope de uma janela para a outra */}
      {voo > 0 && voo < 1 ? (
        <>
          <Caranguejo x={lerp(760, 720, voo)} y={lerp(430, 760, voo)} cel={9} acessorio="carteiro" anda={Math.floor(f / 3) % 2} rot={lerp(-8, 8, voo)} />
          <Sprite mapa={ENVELOPE.mapa} cores={ENVELOPE.cores} cel={6} x={lerp(820, 780, voo)} y={lerp(400, 730, voo)} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
