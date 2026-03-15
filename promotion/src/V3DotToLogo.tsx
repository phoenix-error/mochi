import { loadFont } from "@remotion/google-fonts/Inter";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Blob } from "./Blob";
import { COLORS } from "./colors";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "400"],
  subsets: ["latin"],
});

const CENTER = 540;
const FONT_SIZE = 120;
const PERIOD_OFFSET_X = 133;
const PERIOD_OFFSET_Y = 0;
const PERIOD_X = CENTER + PERIOD_OFFSET_X;
const PERIOD_Y = CENTER + PERIOD_OFFSET_Y;

export const V3DotToLogo = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // --- Phase 1: Blob appears (0-60) ---
  const entryOpacity = spring({
    frame,
    fps,
    from: 0,
    to: 1,
    config: { damping: 20, stiffness: 80 },
  });

  const entrySize = spring({
    frame,
    fps,
    from: 0,
    to: 100,
    config: { damping: 15, stiffness: 60 },
  });

  // --- Phase 2: Blob pulses (60-120) ---
  const pulseSize =
    frame >= 60 && frame < 120
      ? Math.sin((frame - 60) / 10) * 20 + 110
      : frame < 60
        ? entrySize
        : 110;

  // --- Phase 3: Blob shrinks and moves (120-180) ---
  const shrinkProgress = spring({
    frame: Math.max(0, frame - 120),
    fps,
    from: 0,
    to: 1,
    config: { damping: 18, stiffness: 50 },
  });

  const moveProgress = spring({
    frame: Math.max(0, frame - 120),
    fps,
    from: 0,
    to: 1,
    config: { damping: 14, stiffness: 40 },
  });

  const preShrinkSize = frame < 120 ? pulseSize : 110;
  const blobSize = interpolate(shrinkProgress, [0, 1], [preShrinkSize, 12]);

  const blobX = interpolate(moveProgress, [0, 1], [CENTER, PERIOD_X]);
  const blobY = interpolate(moveProgress, [0, 1], [CENTER, PERIOD_Y]);

  const wobbleAmount = interpolate(
    frame,
    [0, 60, 120, 180],
    [0.3, 0.3, 0.4, 0.1],
    { extrapolateRight: "clamp" }
  );

  // --- Phase 4: Text fades in (180-200) ---
  const textOpacity = spring({
    frame: Math.max(0, frame - 180),
    fps,
    from: 0,
    to: 1,
    config: { damping: 20, stiffness: 80 },
  });

  // Final blob opacity: entry spring for phase 1, then always 1
  const blobOpacity = frame < 60 ? entryOpacity : 1;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Text: "Mochi" without period */}
      <div
        style={{
          position: "absolute",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          opacity: textOpacity,
        }}
      >
        <span
          style={{
            fontFamily,
            fontSize: FONT_SIZE,
            fontWeight: 600,
            color: COLORS.fg,
            letterSpacing: "-0.04em",
            lineHeight: 1,
          }}
        >
          Mochi
        </span>
      </div>

      {/* Blob acting as the period */}
      <Blob
        color={COLORS.fg}
        complexity={8}
        cx={blobX}
        cy={blobY}
        opacity={blobOpacity}
        size={blobSize}
        wobbleAmount={wobbleAmount}
        wobbleSpeed={0.02}
      />
    </AbsoluteFill>
  );
};
