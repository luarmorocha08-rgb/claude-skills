import React from "react";
import { Composition } from "remotion";
import { FPS, W, H } from "./base";
import { FIM } from "./dados";
import { Reel } from "./Reel";
import { Capa } from "./Capa";

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={FIM} fps={FPS} width={W} height={H} />
    <Composition id="Capa" component={Capa} durationInFrames={1} fps={FPS} width={W} height={H} />
  </>
);
