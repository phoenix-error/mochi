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

const Toast = ({
  text,
  x,
  y,
  enterFrame,
  fadeStart,
}: {
  text: string;
  x: number;
  y: number;
  enterFrame: number;
  fadeStart: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const offsetFrame = frame - enterFrame;

  if (offsetFrame < 0) {
    return null;
  }

  const slideX = spring({
    frame: offsetFrame,
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  const translateX = interpolate(slideX, [0, 1], [100, 0]);

  const wobble =
    1 +
    Math.sin(offsetFrame * 0.15) * 0.008 +
    Math.cos(offsetFrame * 0.23) * 0.005;

  const opacity = interpolate(frame, [fadeStart, fadeStart + 15], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 350,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.fg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `translateX(${translateX}px) scale(${wobble})`,
        opacity,
        fontFamily,
      }}
    >
      <span
        style={{
          color: "#ece0d1",
          fontSize: 18,
          fontWeight: 500,
        }}
      >
        {text}
      </span>
    </div>
  );
};

export const V1Brewing = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mochiProgress = spring({
    frame: Math.max(0, frame - 220),
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  const mochiScale = interpolate(mochiProgress, [0, 1], [0.9, 1]);
  const mochiTranslateY = interpolate(mochiProgress, [0, 1], [40, 0]);
  const mochiOpacity = interpolate(frame, [220, 235], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        fontFamily,
      }}
    >
      <Toast enterFrame={0} fadeStart={60} text="Something" x={680} y={350} />
      <Toast enterFrame={65} fadeStart={125} text="beautiful" x={650} y={480} />
      <Toast
        enterFrame={130}
        fadeStart={185}
        text="is brewing."
        x={700}
        y={610}
      />

      {frame >= 220 && (
        <AbsoluteFill
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: mochiOpacity,
            transform: `scale(${mochiScale}) translateY(${mochiTranslateY}px)`,
          }}
        >
          <span
            style={{
              fontSize: 120,
              fontWeight: 600,
              color: COLORS.fg,
              letterSpacing: "-0.04em",
            }}
          >
            Mochi
            <span style={{ color: COLORS.muted }}>.</span>
          </span>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
