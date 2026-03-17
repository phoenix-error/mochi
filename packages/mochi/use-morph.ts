import { animate } from "motion";
import React from "react";

import { morphPath, morphPathCenter } from "./morph-path";
import type { PresetConfig } from "./presets";

const DEFAULT_EXPAND_DUR = 0.6;
const DEFAULT_COLLAPSE_DUR = 0.9;
const SMOOTH_EASE: [number, number, number, number] = [0.4, 0, 0.2, 1];

type Alignment = "left" | "center";

interface UseMorphOptions {
  alignment: Alignment;
  bodyWidth: number;
  open: boolean;
  pillWidth: number;
  preset: PresetConfig;
  reducedMotion: boolean;
  totalHeight: number;
}

export interface MorphHandle {
  /** Whether we're in a collapse animation. */
  collapsing: React.RefObject<boolean>;
  /** Current morph progress 0–1. */
  morphT: React.RefObject<number>;
  pathRef: React.RefObject<SVGPathElement | null>;
}

function getPathFn(alignment: Alignment) {
  if (alignment === "center") {
    return morphPathCenter;
  }
  return morphPath;
}

export function useMorph({
  pillWidth,
  bodyWidth,
  totalHeight,
  open,
  preset,
  alignment,
  reducedMotion,
}: UseMorphOptions): MorphHandle {
  const pathRef = React.useRef<SVGPathElement | null>(null);
  const morphTRef = React.useRef(0);
  const collapsingRef = React.useRef(false);
  const ctrlRef = React.useRef<ReturnType<typeof animate> | null>(null);

  // Keep latest values in refs for the animation callback
  const dimsRef = React.useRef({ pillWidth, bodyWidth, totalHeight });
  dimsRef.current = { pillWidth, bodyWidth, totalHeight };
  const alignRef = React.useRef(alignment);
  alignRef.current = alignment;

  const flush = React.useCallback(() => {
    const el = pathRef.current;
    if (!el) {
      return;
    }
    const { pillWidth: pw, bodyWidth: bw, totalHeight: th } = dimsRef.current;
    const fn = getPathFn(alignRef.current);
    const d = fn(pw, bw, th, morphTRef.current);
    el.setAttribute("d", d);
  }, []);

  // Drive morph animation when open changes
  React.useEffect(() => {
    ctrlRef.current?.stop();
    collapsingRef.current = false;

    if (reducedMotion) {
      morphTRef.current = open ? 1 : 0;
      flush();
      return;
    }

    const from = morphTRef.current;
    const to = open ? 1 : 0;
    if (from === to) {
      flush();
      return;
    }

    if (!open) {
      collapsingRef.current = true;
    }

    const duration = open ? DEFAULT_EXPAND_DUR : DEFAULT_COLLAPSE_DUR;
    const transition = preset.spring
      ? {
          type: "spring" as const,
          duration,
          bounce: open ? preset.bounce : preset.bounce * 0.875,
        }
      : {
          duration,
          ease: SMOOTH_EASE,
        };

    ctrlRef.current = animate(from, to, {
      ...transition,
      onUpdate: (v) => {
        morphTRef.current = v;
        flush();
      },
      onComplete: () => {
        morphTRef.current = to;
        collapsingRef.current = false;
        flush();
      },
    });
  }, [open, preset.bounce, preset.spring, reducedMotion, flush]);

  // Update path when dimensions change (without restarting the animation)
  React.useLayoutEffect(() => {
    flush();
  }, [pillWidth, bodyWidth, totalHeight, flush]);

  return { pathRef, morphT: morphTRef, collapsing: collapsingRef };
}
