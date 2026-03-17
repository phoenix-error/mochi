/**
 * SVG path morphing for gooey toast transitions.
 *
 * Generates a continuous SVG path that smoothly interpolates between
 * a pill shape (t=0) and a full expanded toast shape (t=1).
 *
 * Based on goey-toast's morphPath algorithm.
 */

/** Pill height constant — the compact toast height used in morph calculations. */
export const PH = 34;

const MIN_BODY_FOR_CORNERS = 8;

// ─── Left-aligned morph ──────────────────────────────────────────────────────

function morphPathRaw(pw: number, bw: number, th: number, t: number): string {
  const pr = PH / 2;
  const pillW = Math.min(pw, bw);

  const bodyH = PH + (th - PH) * t;

  // Pure pill when t is zero or body too small for rounded corners
  if (t <= 0 || bodyH - PH < MIN_BODY_FOR_CORNERS) {
    return `M 0,${pr} A ${pr},${pr} 0 0 1 ${pr},0 H ${pillW - pr} A ${pr},${pr} 0 0 1 ${pillW},${pr} A ${pr},${pr} 0 0 1 ${pillW - pr},${PH} H ${pr} A ${pr},${pr} 0 0 1 0,${pr} Z`;
  }

  const curve = 14 * t;
  const cr = Math.min(16, (bodyH - PH) * 0.45);
  const bodyW = pillW + (bw - pillW) * t;
  const bodyTop = PH - curve;
  const qEndX = Math.min(pillW + curve, bodyW - cr);

  return `M 0,${pr} A ${pr},${pr} 0 0 1 ${pr},0 H ${pillW - pr} A ${pr},${pr} 0 0 1 ${pillW},${pr} L ${pillW},${bodyTop} Q ${pillW},${bodyTop + curve} ${qEndX},${bodyTop + curve} H ${bodyW - cr} A ${cr},${cr} 0 0 1 ${bodyW},${bodyTop + curve + cr} L ${bodyW},${bodyH - cr} A ${cr},${cr} 0 0 1 ${bodyW - cr},${bodyH} H ${cr} A ${cr},${cr} 0 0 1 0,${bodyH - cr} Z`;
}

// ─── Center-aligned morph ────────────────────────────────────────────────────

function morphPathCenterRaw(
  pw: number,
  bw: number,
  th: number,
  t: number
): string {
  const pr = PH / 2;
  const pillW = Math.min(pw, bw);
  const pillOffset = (bw - pillW) / 2;

  if (t <= 0 || PH + (th - PH) * t - PH < MIN_BODY_FOR_CORNERS) {
    return `M ${pillOffset},${pr} A ${pr},${pr} 0 0 1 ${pillOffset + pr},0 H ${pillOffset + pillW - pr} A ${pr},${pr} 0 0 1 ${pillOffset + pillW},${pr} A ${pr},${pr} 0 0 1 ${pillOffset + pillW - pr},${PH} H ${pillOffset + pr} A ${pr},${pr} 0 0 1 ${pillOffset},${pr} Z`;
  }

  const bodyH = PH + (th - PH) * t;
  const curve = 14 * t;
  const cr = Math.min(16, (bodyH - PH) * 0.45);
  const bodyTop = PH - curve;

  const bodyCenter = bw / 2;
  const halfBodyW = pillW / 2 + ((bw - pillW) / 2) * t;
  const bodyLeft = bodyCenter - halfBodyW;
  const bodyRight = bodyCenter + halfBodyW;

  const qLeftX = Math.max(bodyLeft + cr, pillOffset - curve);
  const qRightX = Math.min(bodyRight - cr, pillOffset + pillW + curve);

  return `M ${pillOffset},${pr} A ${pr},${pr} 0 0 1 ${pillOffset + pr},0 H ${pillOffset + pillW - pr} A ${pr},${pr} 0 0 1 ${pillOffset + pillW},${pr} L ${pillOffset + pillW},${bodyTop} Q ${pillOffset + pillW},${bodyTop + curve} ${qRightX},${bodyTop + curve} H ${bodyRight - cr} A ${cr},${cr} 0 0 1 ${bodyRight},${bodyTop + curve + cr} L ${bodyRight},${bodyH - cr} A ${cr},${cr} 0 0 1 ${bodyRight - cr},${bodyH} H ${bodyLeft + cr} A ${cr},${cr} 0 0 1 ${bodyLeft},${bodyH - cr} L ${bodyLeft},${bodyTop + curve + cr} A ${cr},${cr} 0 0 1 ${bodyLeft + cr},${bodyTop + curve} H ${qLeftX} Q ${pillOffset},${bodyTop + curve} ${pillOffset},${bodyTop} Z`;
}

// ─── Memoization ─────────────────────────────────────────────────────────────

type PathFn = (pw: number, bw: number, th: number, t: number) => string;

function memoizePath(fn: PathFn): PathFn {
  let lastArgs = "";
  let lastResult = "";
  return (pw, bw, th, t) => {
    // Round t to 3 decimals to avoid floating point cache misses
    const rt = Math.round(t * 1000) / 1000;
    const key = `${pw},${bw},${th},${rt}`;
    if (key !== lastArgs) {
      lastArgs = key;
      lastResult = fn(pw, bw, th, rt);
    }
    return lastResult;
  };
}

export const morphPath = memoizePath(morphPathRaw);
export const morphPathCenter = memoizePath(morphPathCenterRaw);
