import { Composition, Folder } from "remotion";
import { MochiTeaser } from "./MochiTeaser";
import { V1Brewing } from "./V1Brewing";
import { V2Cascade } from "./V2Cascade";
import { V3DotToLogo } from "./V3DotToLogo";
import { V4Lifecycle } from "./V4Lifecycle";
import { V5MinimalGlow } from "./V5MinimalGlow";
import { V6BlobToToast } from "./V6BlobToToast";

const SHARED = {
  durationInFrames: 300,
  fps: 30,
  width: 1080,
  height: 1080,
} as const;

export const RemotionRoot = () => {
  return (
    <>
      <Composition component={MochiTeaser} id="MochiTeaser" {...SHARED} />
      <Folder name="Variants">
        <Composition component={V1Brewing} id="V1-Brewing" {...SHARED} />
        <Composition component={V2Cascade} id="V2-Cascade" {...SHARED} />
        <Composition component={V3DotToLogo} id="V3-DotToLogo" {...SHARED} />
        <Composition component={V4Lifecycle} id="V4-Lifecycle" {...SHARED} />
        <Composition
          component={V5MinimalGlow}
          id="V5-MinimalGlow"
          {...SHARED}
        />
        <Composition
          component={V6BlobToToast}
          id="V6-BlobToToast"
          {...SHARED}
        />
      </Folder>
    </>
  );
};
