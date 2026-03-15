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

export const V5MinimalGlow = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // --- Background glow ---
  const glowFadeInOpacity = interpolate(frame, [0, 30], [0, 0.08], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });

  const isBreathing = frame >= 60;
  const breathScale = isBreathing ? 1 + Math.sin(frame / 30) * 0.1 : 1;
  const breathOpacity = isBreathing
    ? 0.06 + Math.sin(frame / 25) * 0.03
    : glowFadeInOpacity;

  const glowOpacity = frame < 60 ? glowFadeInOpacity : breathOpacity;
  const glowScale = frame < 60 ? 1 : breathScale;

  // --- "Mochi." title ---
  const titleSpring = spring({
    frame: frame - 30,
    fps,
    config: { damping: 20, stiffness: 80 },
  });

  const titleOpacity = interpolate(titleSpring, [0, 1], [0, 1]);
  const titleScale = interpolate(titleSpring, [0, 1], [0.95, 1]);

  // --- Tagline ---
  const taglineInOpacity = interpolate(frame, [100, 120], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const taglineInY = interpolate(frame, [100, 120], [15, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const taglineOutOpacity = interpolate(frame, [220, 245], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const taglineOutY = interpolate(frame, [220, 245], [0, -10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const taglineOpacity = taglineInOpacity * taglineOutOpacity;
  const taglineY = taglineInY + taglineOutY;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        fontFamily,
      }}
    >
      {/* Glow layer */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 800,
            height: 800,
            borderRadius: "50%",
            background: COLORS.fg,
            filter: "blur(80px)",
            opacity: glowOpacity,
            transform: `scale(${glowScale})`,
          }}
        />
      </AbsoluteFill>

      {/* Text layer */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
        }}
      >
        {/* Title */}
        <div
          style={{
            fontSize: 140,
            fontWeight: 600,
            color: COLORS.fg,
            letterSpacing: "-0.05em",
            opacity: titleOpacity,
            transform: `scale(${titleScale})`,
          }}
        >
          Mochi
          <span style={{ color: COLORS.muted }}>.</span>
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: 26,
            fontWeight: 400,
            color: COLORS.muted,
            letterSpacing: "-0.01em",
            opacity: taglineOpacity,
            transform: `translateY(${taglineY}px)`,
            marginTop: 16,
          }}
        >
          Toasts, reimagined.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
