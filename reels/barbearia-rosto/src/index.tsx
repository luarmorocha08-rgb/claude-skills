import React from "react";
import { Composition, Still, registerRoot } from "remotion";
import { Capa } from "./Capa";
import { DURACAO, Reel } from "./Reel";
registerRoot(() => (<><Composition id="Reel" component={Reel} durationInFrames={DURACAO} fps={30} width={1080} height={1920} /><Still id="Capa" component={Capa} width={1080} height={1920} /></>));
