import { AbsoluteFill, Sequence } from "remotion";
import { BlobScene } from "./BlobScene";
import { COLORS } from "./colors";
import { TextReveal } from "./TextReveal";

export const MochiTeaser = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      <Sequence durationInFrames={300} premountFor={30}>
        <BlobScene />
      </Sequence>
      <Sequence durationInFrames={300} premountFor={30}>
        <TextReveal />
      </Sequence>
    </AbsoluteFill>
  );
};
