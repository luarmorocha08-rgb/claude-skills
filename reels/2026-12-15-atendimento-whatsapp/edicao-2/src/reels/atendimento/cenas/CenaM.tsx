import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FT, cena, clamp, digita, lerp, rev, sai, suave } from "../base";
import { Cidade } from "../cenarios";
import { Assistente, Brilho, Carimbo, CardCTA2, Conversa, Digitando, Dono, Etiqueta, Fundo2, Marca, Quarto, Relogio, Resumo, Selo, Zs, hhmm, pula } from "../pecas";

/** M · "Se a conversa sai do roteiro, ela passa pra você." — pergunta fora do roteiro e a passagem para o dono */
const T = cena("g1");
export const CenaM: React.FC = () => {
  const f = useCurrentFrame();
  const fR = T.quando("g1", "roteiro");
  const fP = T.quando("g1", "passa");
  const voa = sai(rev(f, fP, 12));
  return (
    <AbsoluteFill>
      <Fundo2 cor="#F6EEE2" />
      <Conversa f={f} nome="Marcos Refrigeração" status="online · assistente virtual" x={90} y={70} w={720} h={640} tam={30}
        msgs={[
          { lado: "out", texto: "E se eu instalar mais 3 aparelhos, faz um preço?", hora: "22:49", ini: -8 },
          { lado: "in", tag: "ASSISTENTE VIRTUAL", texto: "Boa! Isso o Marcos responde pessoalmente. Já passei pra ele.", hora: "22:49", ini: fR },
        ]} />
      <Dono x={720} y={1040} cel={14} />
      <div style={{ position: "absolute", left: lerp(300, 610, voa), top: lerp(760, 820, voa) - Math.sin(voa * Math.PI) * 120, opacity: f >= fP ? 1 - clamp((voa - 0.9) * 10) : 0, background: "#FFFFFF", borderRadius: 14, padding: "10px 16px", fontFamily: FT.mono, fontWeight: 700, fontSize: 24, color: COR.tinta, boxShadow: "0 8px 20px rgba(0,0,0,0.15)" }}>RESUMO ➜</div>
      <Etiqueta texto="PASSA PRA VOCÊ" x={300} y={960} f={f} ini={fP + 4} tam={38} />
      <Selo />
    </AbsoluteFill>
  );
};
