import { loadFont } from "@remotion/google-fonts/Inter";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { createNoise2D } from "simplex-noise";
import { Blob } from "./Blob";
import { COLORS } from "./colors";

const toastNoise = createNoise2D(() => 0.73);

const { fontFamily } = loadFont("normal", {
  weights: ["600", "500", "400"],
  subsets: ["latin"],
});

// Real Mochi toast constants
const TOAST_WIDTH = 350;
const TOAST_HEIGHT = 40;
const TOAST_ROUNDNESS = 16;
const TOAST_FILL = "#1a1a1a";
const GOOEY_BLUR = TOAST_ROUNDNESS * 0.5;

// Success state
const STATE_SUCCESS = "#45b058";
const STATE_SUCCESS_BG = "rgba(69, 176, 88, 0.2)";

const TOAST_TITLE = "Success";

// Scale factor for 1080 canvas
const S = 2.2;

export const V6BlobToToast = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;

  // --- Phase 1 (0-70): Blob appears and pulses ---
  const blobEnter = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 80 },
  });
  const blobOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = Math.sin(time * 3) * 15 + 100;

  // Blob shrinks and fades out as toast takes over
  const blobShrink = interpolate(frame, [65, 85], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blobScale = interpolate(frame, [65, 85], [1, 0.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // --- Phase 2 (75-130): Real SVG toast emerges ---
  // Toast appears as a tiny circle and springs to full pill width
  const toastEnterOpacity = interpolate(frame, [70, 85], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const toastScaleSpring = spring({
    frame: Math.max(0, frame - 75),
    fps,
    config: { damping: 12, stiffness: 80 },
  });
  const toastScale = interpolate(toastScaleSpring, [0, 1], [0.5, 1]);

  // Pill width animates from small circle to full width
  const pillWidthSpring = spring({
    frame: Math.max(0, frame - 80),
    fps,
    config: { damping: 14, stiffness: 60 },
  });
  const pillWidth = interpolate(
    pillWidthSpring,
    [0, 1],
    [TOAST_HEIGHT, TOAST_WIDTH]
  );
  // --- Phase 3 (130-190): Header content appears ---
  const headerOpacity = interpolate(frame, [125, 145], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Typewriter
  const typeProgress = interpolate(frame, [140, 175], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const charsToShow = Math.floor(typeProgress * TOAST_TITLE.length);
  const displayedTitle = TOAST_TITLE.slice(0, charsToShow);
  const cursorVisible =
    charsToShow < TOAST_TITLE.length && frame >= 140
      ? Math.sin(time * 8) > 0
      : false;

  // --- Phase 4 (195-225): Toast exits ---
  const exitScale = interpolate(frame, [195, 220], [1, 0.95], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(frame, [195, 220], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // --- Phase 5 (230-300): "Mochi." ---
  const titleFrame = frame - 230;
  const titleSpring = spring({
    frame: Math.max(0, titleFrame),
    fps,
    config: { damping: 12, stiffness: 100 },
  });
  const mochiOpacity = interpolate(titleFrame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mochiY = interpolate(titleSpring, [0, 1], [40, 0]);
  const mochiScale = interpolate(titleSpring, [0, 1], [0.9, 1]);

  // Subtext appears slightly after "Mochi."
  const subFrame = frame - 248;
  const subOpacity = interpolate(subFrame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subY = interpolate(subFrame, [0, 18], [15, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const showBlob = frame < 90;
  const showToast = frame >= 70 && frame < 225;

  // SVG dimensions for toast (scaled)
  const svgW = (TOAST_WIDTH + 40) * S;
  const svgH = (TOAST_HEIGHT + 40) * S;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg, fontFamily }}>
      {/* Blob phase — shrinks as toast emerges */}
      {showBlob && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: blobOpacity * blobShrink,
            transform: `scale(${blobEnter * blobScale})`,
            transformOrigin: "center",
          }}
        >
          <Blob
            color={TOAST_FILL}
            complexity={10}
            cx={540}
            cy={540}
            size={pulse}
            wobbleAmount={0.3}
            wobbleSpeed={0.015}
          />
        </div>
      )}

      {/* Real Mochi toast — SVG gooey pill + header */}
      {showToast && (
        <div
          style={{
            position: "absolute",
            left: 540 - (TOAST_WIDTH * S) / 2,
            top: 540 - (TOAST_HEIGHT * S) / 2,
            width: TOAST_WIDTH * S,
            height: TOAST_HEIGHT * S,
            opacity: toastEnterOpacity * exitOpacity,
            transform: `scale(${toastScale * exitScale})`,
            transformOrigin: "center",
          }}
        >
          {/* Gooey SVG canvas */}
          <svg
            height={svgH}
            style={{
              position: "absolute",
              top: -20 * S,
              left: -20 * S,
              overflow: "visible",
            }}
            width={svgW}
          >
            <defs>
              <filter
                colorInterpolationFilters="sRGB"
                height="140%"
                id="mochi-gooey-promo"
                width="140%"
                x="-20%"
                y="-20%"
              >
                <feGaussianBlur
                  in="SourceGraphic"
                  result="blur"
                  stdDeviation={GOOEY_BLUR * S}
                />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  result="goo"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"
                />
                <feComposite in="SourceGraphic" in2="goo" operator="atop" />
              </filter>
            </defs>
            <g style={{ filter: "url(#mochi-gooey-promo)" }}>
              {/* Base pill shape */}
              <rect
                fill={TOAST_FILL}
                height={TOAST_HEIGHT * S}
                rx={TOAST_ROUNDNESS * S}
                ry={TOAST_ROUNDNESS * S}
                width={pillWidth * S}
                x={20 * S}
                y={20 * S}
              />
              {/* Small blobs along edges — gooey filter merges them for organic feel */}
              {Array.from({ length: 10 }).map((_, i) => {
                const angle = (i / 10) * Math.PI * 2;
                const n = toastNoise(
                  Math.cos(angle) * 2 + time * 0.7,
                  Math.sin(angle) * 2 + time * 0.7
                );
                const blobR = (4 + n * 2.5) * S;
                const centerX = 20 * S + (pillWidth * S) / 2;
                const centerY = 20 * S + (TOAST_HEIGHT * S) / 2;
                const halfW = (pillWidth * S) / 2;
                const halfH = (TOAST_HEIGHT * S) / 2;
                // Place blobs on the pill edge
                const edgeX = centerX + Math.cos(angle) * halfW * 0.95;
                const edgeY = centerY + Math.sin(angle) * halfH * 0.95;
                return (
                  <circle
                    cx={edgeX}
                    cy={edgeY}
                    fill={TOAST_FILL}
                    key={i}
                    r={blobR}
                  />
                );
              })}
            </g>
          </svg>

          {/* Header: badge + title */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              height: TOAST_HEIGHT * S,
              display: "flex",
              alignItems: "center",
              padding: `0 ${8 * S}px`,
              gap: 8 * S,
              opacity: headerOpacity,
            }}
          >
            {/* Badge */}
            <div
              style={{
                width: 24 * S,
                height: 24 * S,
                borderRadius: 9999,
                backgroundColor: STATE_SUCCESS_BG,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg
                fill="none"
                height={16 * S}
                stroke={STATE_SUCCESS}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                width={16 * S}
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>

            {/* Title */}
            <span
              style={{
                fontSize: 0.825 * 16 * S,
                fontWeight: 500,
                color: STATE_SUCCESS,
                textTransform: "capitalize" as const,
                whiteSpace: "nowrap",
                lineHeight: `${16 * S}px`,
              }}
            >
              {displayedTitle}
              {cursorVisible && (
                <span style={{ color: STATE_SUCCESS, opacity: 0.5 }}>|</span>
              )}
            </span>
          </div>
        </div>
      )}

      {/* "Mochi." */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontSize: 120,
            fontWeight: 600,
            color: COLORS.fg,
            letterSpacing: "-0.04em",
            opacity: mochiOpacity,
            transform: `translateY(${mochiY}px) scale(${mochiScale})`,
          }}
        >
          Mochi
          <span style={{ color: COLORS.muted }}>.</span>
        </div>
        <div
          style={{
            fontSize: 26,
            fontWeight: 400,
            color: COLORS.muted,
            marginTop: 16,
            opacity: subOpacity,
            transform: `translateY(${subY}px)`,
            letterSpacing: "-0.01em",
          }}
        >
          Toasts that feel alive.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
