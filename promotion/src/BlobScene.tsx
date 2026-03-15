import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Blob } from "./Blob";
import { COLORS } from "./colors";

export const BlobScene = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Beat 1 (0-2s): Blob fades in
  const enterOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const enterScale = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 80 },
  });

  // Beat 2 (2-4s): Blob grows and wobbles more
  const growSize = interpolate(frame, [60, 120], [120, 160], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const wobbleIntensity = interpolate(
    frame,
    [60, 90, 120],
    [0.25, 0.45, 0.25],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Beat 3 (4-5.3s): Morph to pill silhouette
  const morphProgress = interpolate(frame, [120, 160], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const pillStretch = interpolate(morphProgress, [0.3, 1], [1, 2.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const pillSquash = interpolate(morphProgress, [0.3, 1], [1, 0.45], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Beat 4-5 (5.3-7s): Fully disappear before text arrives
  const sceneOpacity = interpolate(frame, [160, 190], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const blurOut = interpolate(frame, [160, 185], [0, 40], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: enterOpacity * sceneOpacity,
        filter: `blur(${blurOut}px)`,
        transform: `scale(${enterScale})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scaleX(${pillStretch}) scaleY(${pillSquash})`,
          transformOrigin: "center",
        }}
      >
        <Blob
          color={COLORS.fg}
          complexity={10}
          cx={540}
          cy={540}
          size={growSize}
          wobbleAmount={wobbleIntensity}
          wobbleSpeed={0.015}
        />
      </div>
    </div>
  );
};
