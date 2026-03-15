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

export const V4Lifecycle = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // --- Toast lifecycle animations ---

  // Frames 0-40: Entry scale and opacity
  const entryScale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.6 },
    from: 0.5,
    to: 1,
  });

  const entryOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Frames 40-80: Width expands to show title
  const titleWidth = spring({
    frame: frame - 40,
    fps,
    config: { damping: 14, stiffness: 100, mass: 0.7 },
    from: 60,
    to: 200,
  });

  const toastWidth =
    frame < 40
      ? 60
      : frame < 130
        ? titleWidth
        : frame < 170
          ? spring({
              frame: frame - 130,
              fps,
              config: { damping: 14, stiffness: 100, mass: 0.7 },
              from: 200,
              to: 140,
            })
          : 140;

  // Title text opacity
  const titleOpacity = interpolate(frame, [50, 65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Frames 80-130: Height expands to show description
  const expandedHeight = spring({
    frame: frame - 80,
    fps,
    config: { damping: 14, stiffness: 100, mass: 0.7 },
    from: 40,
    to: 120,
  });

  // Frames 130-170: Height collapses back
  const collapsedHeight = spring({
    frame: frame - 130,
    fps,
    config: { damping: 14, stiffness: 100, mass: 0.7 },
    from: 120,
    to: 40,
  });

  const toastHeight =
    frame < 80 ? 40 : frame < 130 ? expandedHeight : collapsedHeight;

  // Description opacity
  const descriptionOpacity =
    frame < 80
      ? 0
      : frame < 130
        ? interpolate(frame, [90, 105], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : interpolate(frame, [130, 145], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

  // Frames 170-200: Exit
  const exitScale = spring({
    frame: frame - 170,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.6 },
    from: 1,
    to: 0.9,
  });

  const exitOpacity = interpolate(frame, [170, 195], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const toastScale = frame < 170 ? entryScale : exitScale;
  const toastOpacity = frame < 170 ? entryOpacity : exitOpacity;

  // --- "Mochi." reveal ---
  const mochiScale = spring({
    frame: frame - 220,
    fps,
    config: { damping: 12, stiffness: 100, mass: 0.8 },
    from: 0.9,
    to: 1,
  });

  const mochiTranslateY = spring({
    frame: frame - 220,
    fps,
    config: { damping: 12, stiffness: 100, mass: 0.8 },
    from: 30,
    to: 0,
  });

  const mochiOpacity = interpolate(frame, [220, 235], [0, 1], {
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
      {/* Toast notification */}
      {frame < 200 && (
        <div
          style={{
            position: "absolute",
            top: 200,
            left: 700,
            width: toastWidth,
            height: toastHeight,
            borderRadius: 20,
            backgroundColor: COLORS.fg,
            transform: `scale(${toastScale})`,
            opacity: toastOpacity,
            transformOrigin: "top right",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            padding: "0 14px",
          }}
        >
          {/* Top row: icon + title */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              height: 40,
              minHeight: 40,
              gap: 8,
            }}
          >
            {/* Circle icon */}
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: COLORS.cream,
                flexShrink: 0,
              }}
            />
            {/* Title text */}
            {frame >= 40 && (
              <span
                style={{
                  color: COLORS.cream,
                  fontSize: 14,
                  fontWeight: 500,
                  fontFamily,
                  opacity: titleOpacity,
                  whiteSpace: "nowrap",
                }}
              >
                Deployed
              </span>
            )}
          </div>

          {/* Description area */}
          {frame >= 80 && frame < 170 && (
            <div
              style={{
                opacity: descriptionOpacity,
                paddingTop: 4,
                paddingBottom: 14,
                paddingLeft: 20,
              }}
            >
              <span
                style={{
                  color: COLORS.cream,
                  fontSize: 13,
                  fontWeight: 400,
                  fontFamily,
                  lineHeight: "1.4",
                }}
              >
                Your changes are now live across all regions.
              </span>
            </div>
          )}
        </div>
      )}

      {/* "Mochi." reveal */}
      {frame >= 220 && (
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
