import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cena, estala, lerp, quadro, rev, sai } from "../base";
import { Escritorio } from "../cenarios";
import { Balao, Caranguejo, ENVELOPE, PICARETA, PRANCHETA, Sprite } from "../pixel";

/**
 * J · "E dá pra ter mais uma sessão que funciona como gerente."   (tela cheia)
 * O escritório: o de capacete e o carteiro trabalhando nas mesas; em "sessão" a porta abre e entra o
 * gerente de gravata com a prancheta; em "funciona" ele pergunta, em "gerente" os dois respondem.
 */
const T = cena("e1");
const PORTA = T.quando("e1", "sessão") - 5;
const CHEGOU = PORTA + 20;
const PERGUNTA = T.quando("e1", "funciona") - 2;
const RESPOSTAS = T.quando("e1", "gerente") - 2;

export const CenaJ: React.FC = () => {
  const f = useCurrentFrame();
  const porta = rev(f, PORTA, 5);
  const anda = sai(rev(f, PORTA + 4, CHEGOU - PORTA - 4));
  const golpe = quadro(f, 4);
  return (
    <AbsoluteFill>
      <Escritorio f={f} porta={porta} />
      {/* os dois trabalhando */}
      <Caranguejo x={250} y={760} cel={12} acessorio="capacete" />
      <Sprite mapa={PICARETA.mapa} cores={PICARETA.cores} cel={10} x={355} y={730} rot={golpe ? 30 : -5} />
      <Caranguejo x={680} y={760} cel={12} acessorio="carteiro" espelha />
      <Sprite mapa={ENVELOPE.mapa} cores={ENVELOPE.cores} cel={8} x={600} y={700 - golpe * 6} />
      {/* o gerente sai pela porta e desce até a frente */}
      {f >= PORTA + 3 ? (
        <>
          <Caranguejo x={450} y={lerp(470, 1010, anda)} cel={lerp(5, 12, anda)} acessorio="gravata" anda={anda < 1 ? quadro(f, 3) : 0} />
          {anda > 0.6 ? <Sprite mapa={PRANCHETA.mapa} cores={PRANCHETA.cores} cel={9} x={545} y={990} rot={12} /> : null}
        </>
      ) : null}
      <Balao x={450} y={890} texto={<>E aí, como tá<br />todo mundo?</>} tam={34} aparece={estala(rev(f, PERGUNTA, 6))} />
      <Balao x={250} y={620} texto="40 academias achadas" tam={28} aparece={estala(rev(f, RESPOSTAS, 6))} />
      <Balao x={690} y={620} texto={<>10 e-mails enviados,<br />3 respostas</>} tam={28} aparece={estala(rev(f, RESPOSTAS + 4, 6))} />
    </AbsoluteFill>
  );
};
