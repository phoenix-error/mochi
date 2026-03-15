import { loadFont } from "@remotion/google-fonts/Inter";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "./colors";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "400"],
  subsets: ["latin"],
});

export const TextReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // "Mochi." title — appears at frame 190 (6.3s), stays until end
  const titleFrame = frame - 190;
  const titleSpring = spring({
    frame: Math.max(0, titleFrame),
    fps,
    config: { damping: 12, stiffness: 100 },
  });
  const titleOpacity = interpolate(titleFrame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleY = interpolate(titleSpring, [0, 1], [40, 0]);
  const titleScale = interpolate(titleSpring, [0, 1], [0.9, 1]);

  // "Toasts that feel alive." tagline — appears at frame 220, fades out by frame 270
  const taglineFrame = frame - 220;
  const taglineIn = interpolate(taglineFrame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const taglineOut = interpolate(frame, [260, 280], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const taglineOpacity = taglineIn * taglineOut;
  const taglineY = interpolate(taglineFrame, [0, 20], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily,
      }}
    >
      <div
        style={{
          fontSize: 120,
          fontWeight: 600,
          color: COLORS.fg,
          letterSpacing: "-0.04em",
          opacity: titleOpacity,
          transform: `translateY(${titleY}px) scale(${titleScale})`,
        }}
      >
        Mochi
        <span style={{ color: COLORS.muted }}>.</span>
      </div>
      <div
        style={{
          fontSize: 28,
          fontWeight: 400,
          color: COLORS.muted,
          marginTop: 16,
          opacity: taglineOpacity,
          transform: `translateY(${taglineY}px)`,
          letterSpacing: "-0.01em",
        }}
      >
        Toasts that feel alive.
      </div>
    </AbsoluteFill>
  );
};
