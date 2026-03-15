import { useCurrentFrame, useVideoConfig } from "remotion";
import { createNoise2D } from "simplex-noise";

const noise2D = createNoise2D(() => 0.42);

type RectTarget = {
  width: number;
  height: number;
  rx: number;
};

type BlobProps = {
  size: number;
  color: string;
  complexity?: number;
  wobbleSpeed?: number;
  wobbleAmount?: number;
  cx?: number;
  cy?: number;
  opacity?: number;
  /** 0 = circle, 1 = rounded rectangle. Interpolates shape. */
  morphTo?: number;
  /** Target rect dimensions when morphTo > 0 */
  rectTarget?: RectTarget;
  filterId?: string;
};

const catmullRomToBezier = (
  points: Array<{ x: number; y: number }>
): string => {
  const n = points.length;
  if (n < 2) {
    return "";
  }

  const commands: string[] = [];
  commands.push(`M ${points[0].x} ${points[0].y}`);

  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    commands.push(`C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`);
  }

  commands.push("Z");
  return commands.join(" ");
};

/**
 * Generate evenly-spaced points along a rounded rectangle perimeter.
 * Points are placed by arc-length, not by angle, so flat edges get
 * proper density and the shape is a true rounded rect.
 */
const getRoundedRectPoints = (
  cx: number,
  cy: number,
  width: number,
  height: number,
  rx: number,
  numPoints: number
): Array<{ x: number; y: number }> => {
  const halfW = width / 2;
  const halfH = height / 2;
  const r = Math.min(rx, halfW, halfH);

  // Perimeter segments: top edge, top-right corner arc, right edge, etc.
  const straightH = width - 2 * r; // horizontal straight length
  const straightV = height - 2 * r; // vertical straight length
  const cornerArc = (Math.PI / 2) * r; // quarter circle arc length
  const totalPerimeter = 2 * straightH + 2 * straightV + 4 * cornerArc;

  const points: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < numPoints; i++) {
    // Start from top-center, go clockwise
    let d = (i / numPoints) * totalPerimeter;
    let px: number;
    let py: number;

    // Segment 1: top edge (left to right)
    if (d < straightH / 2) {
      px = cx + d;
      py = cy - halfH;
    }
    // Segment 2: top-right corner
    else if ((d -= straightH / 2) < cornerArc) {
      const angle = -Math.PI / 2 + (d / cornerArc) * (Math.PI / 2);
      px = cx + halfW - r + Math.cos(angle) * r;
      py = cy - halfH + r + Math.sin(angle) * r;
    }
    // Segment 3: right edge (top to bottom)
    else if ((d -= cornerArc) < straightV) {
      px = cx + halfW;
      py = cy - halfH + r + d;
    }
    // Segment 4: bottom-right corner
    else if ((d -= straightV) < cornerArc) {
      const angle = 0 + (d / cornerArc) * (Math.PI / 2);
      px = cx + halfW - r + Math.cos(angle) * r;
      py = cy + halfH - r + Math.sin(angle) * r;
    }
    // Segment 5: bottom edge (right to left)
    else if ((d -= cornerArc) < straightH) {
      px = cx + halfW - r - d;
      py = cy + halfH;
    }
    // Segment 6: bottom-left corner
    else if ((d -= straightH) < cornerArc) {
      const angle = Math.PI / 2 + (d / cornerArc) * (Math.PI / 2);
      px = cx - halfW + r + Math.cos(angle) * r;
      py = cy + halfH - r + Math.sin(angle) * r;
    }
    // Segment 7: left edge (bottom to top)
    else if ((d -= cornerArc) < straightV) {
      px = cx - halfW;
      py = cy + halfH - r - d;
    }
    // Segment 8: top-left corner
    else {
      d -= straightV;
      const angle = Math.PI + (d / cornerArc) * (Math.PI / 2);
      px = cx - halfW + r + Math.cos(angle) * r;
      py = cy - halfH + r + Math.sin(angle) * r;
    }

    points.push({ x: px, y: py });
  }

  return points;
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const Blob = ({
  size,
  color,
  complexity = 8,
  wobbleSpeed = 0.02,
  wobbleAmount = 0.3,
  cx = 0,
  cy = 0,
  opacity = 1,
  morphTo = 0,
  rectTarget,
  filterId: externalFilterId,
}: BlobProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const time = (frame / fps) * wobbleSpeed * 60;

  const numPoints = morphTo > 0 ? Math.max(complexity, 32) : complexity;

  // Pre-compute rect target points if morphing
  const rectPoints =
    morphTo > 0 && rectTarget
      ? getRoundedRectPoints(
          cx,
          cy,
          rectTarget.width,
          rectTarget.height,
          rectTarget.rx,
          numPoints
        )
      : null;

  const points: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < numPoints; i++) {
    const angle = (Math.PI * 2 * i) / numPoints;
    const noiseVal = noise2D(
      Math.cos(angle) * 1.5 + time,
      Math.sin(angle) * 1.5 + time
    );

    // Circle point with noise
    const r = size * (1 + noiseVal * wobbleAmount);
    const circleX = cx + Math.cos(angle) * r;
    const circleY = cy + Math.sin(angle) * r;

    if (morphTo > 0 && rectPoints) {
      const rp = rectPoints[i];
      // Apply subtle noise displacement to rect points too (perpendicular to edge)
      const noiseDisplace = noiseVal * wobbleAmount * size * 0.15;
      // Use angle from center for displacement direction
      const rpDx = rp.x - cx;
      const rpDy = rp.y - cy;
      const rpDist = Math.sqrt(rpDx * rpDx + rpDy * rpDy) || 1;
      const rectX = rp.x + (rpDx / rpDist) * noiseDisplace;
      const rectY = rp.y + (rpDy / rpDist) * noiseDisplace;

      points.push({
        x: lerp(circleX, rectX, morphTo),
        y: lerp(circleY, rectY, morphTo),
      });
    } else {
      points.push({ x: circleX, y: circleY });
    }
  }

  const path = catmullRomToBezier(points);
  const filterId = externalFilterId ?? `gooey-${cx}-${cy}-${size}`;

  return (
    <svg
      style={{
        overflow: "visible",
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      <defs>
        <filter
          colorInterpolationFilters="sRGB"
          height="140%"
          id={filterId}
          width="140%"
          x="-20%"
          y="-20%"
        >
          <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="8" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            result="goo"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>
      <g filter={`url(#${filterId})`}>
        <path d={path} fill={color} opacity={opacity} />
      </g>
    </svg>
  );
};
