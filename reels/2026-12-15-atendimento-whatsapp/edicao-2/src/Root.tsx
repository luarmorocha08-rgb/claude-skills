import React from "react";
import { Composition } from "remotion";
import { Reel, DURACAO } from "./reels/atendimento/Reel";
import { Capa } from "./reels/atendimento/Capa";
export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={DURACAO} fps={30} width={1080} height={1920} />
    <Composition id="Capa" component={Capa} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
