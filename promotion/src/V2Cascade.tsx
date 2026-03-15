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

const toasts = [
  { word: "Sent.", y: -210, x: 420, startFrame: 0 },
  { word: "Saved.", y: -150, x: 560, startFrame: 25 },
  { word: "Done.", y: -90, x: 380, startFrame: 45 },
  { word: "Shipped.", y: -30, x: 600, startFrame: 60 },
  { word: "Synced.", y: 30, x: 400, startFrame: 72 },
  { word: "Built.", y: 90, x: 580, startFrame: 82 },
  { word: "Live.", y: 150, x: 350, startFrame: 90 },
  { word: "Ready.", y: 210, x: 520, startFrame: 96 },
];

export const V2Cascade = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mochiScale = spring({
    frame: frame - 210,
    fps,
    config: { damping: 12, stiffness: 100, mass: 0.8 },
    from: 0.9,
    to: 1,
  });

  const mochiTranslateY = spring({
    frame: frame - 210,
    fps,
    config: { damping: 12, stiffness: 100, mass: 0.8 },
    from: 30,
    to: 0,
  });

  const mochiOpacity = interpolate(frame, [210, 225], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        fontFamily,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {toasts.map((toast) => {
        const entryProgress = spring({
          frame: frame - toast.startFrame,
          fps,
          config: { damping: 14, stiffness: 120, mass: 0.6 },
          from: 400,
          to: 0,
        });

        const burstOpacity = interpolate(frame, [150, 175], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const burstScale = interpolate(frame, [150, 175], [1, 0.8], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        if (frame >= 180) {
          return null;
        }

        return (
          <div
            key={toast.word}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: `translate(-50%, -50%) translateX(${toast.x - 540 / 2 + entryProgress}px) translateY(${toast.y}px) scale(${burstScale})`,
              width: 300,
              height: 44,
              borderRadius: 22,
              backgroundColor: COLORS.fg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: burstOpacity,
            }}
          >
            <span
              style={{
                color: COLORS.bg,
                fontSize: 16,
                fontWeight: 500,
                fontFamily,
              }}
            >
              {toast.word}
            </span>
          </div>
        );
      })}

      {frame >= 210 && (
        <div
          style={{
            position: "absolute",
            transform: `scale(${mochiScale}) translateY(${mochiTranslateY}px)`,
            opacity: mochiOpacity,
          }}
        >
          <span
            style={{
              fontSize: 120,
              fontWeight: 600,
              color: COLORS.fg,
              letterSpacing: "-0.04em",
              fontFamily,
            }}
          >
            Mochi
          </span>
          <span
            style={{
              fontSize: 120,
              fontWeight: 600,
              color: COLORS.muted,
              letterSpacing: "-0.04em",
              fontFamily,
            }}
          >
            .
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
