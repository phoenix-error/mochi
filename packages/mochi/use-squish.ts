import { animate } from "motion";
import React from "react";

import type { PresetConfig } from "./presets";
import { squishSpring } from "./presets";

const DEFAULT_EXPAND_DUR = 0.6;
const DEFAULT_COLLAPSE_DUR = 0.9;
const LANDING_DELAY_MS = 45;

// ─── Landing squish ──────────────────────────────────────────────────────────

export function useLandingSquish(
  elRef: React.RefObject<HTMLElement | null>,
  ready: boolean,
  preset: PresetConfig,
  reducedMotion: boolean
) {
  const firedRef = React.useRef(false);
  const ctrlRef = React.useRef<ReturnType<typeof animate> | null>(null);

  React.useEffect(() => {
    if (!ready || firedRef.current || reducedMotion || !elRef.current) {
      return;
    }
    firedRef.current = true;

    const el = elRef.current;
    const timer = window.setTimeout(() => {
      const bScale = preset.bounce / 0.4;
      const compressY = 0.12 * bScale;
      const expandX = 0.06 * bScale;

      ctrlRef.current = animate(0, 1, {
        ...squishSpring(DEFAULT_EXPAND_DUR, DEFAULT_EXPAND_DUR, preset.bounce),
        onUpdate: (v) => {
          const intensity = Math.sin(v * Math.PI);
          const sy = 1 - compressY * intensity;
          const sx = 1 + expandX * intensity;
          el.style.transformOrigin = "center top";
          el.style.transform = `scaleX(${sx}) scaleY(${sy})`;
        },
        onComplete: () => {
          el.style.transform = "";
          el.style.transformOrigin = "";
        },
      });
    }, LANDING_DELAY_MS);

    return () => {
      clearTimeout(timer);
      ctrlRef.current?.stop();
    };
  }, [ready, preset.bounce, reducedMotion, elRef]);
}

// ─── Elastic squish on expand / collapse ─────────────────────────────────────

export function useExpandSquish(
  elRef: React.RefObject<HTMLElement | null>,
  open: boolean,
  preset: PresetConfig,
  reducedMotion: boolean
) {
  const wasOpenRef = React.useRef(false);
  const ctrlRef = React.useRef<ReturnType<typeof animate> | null>(null);

  React.useEffect(() => {
    const el = elRef.current;
    if (!el || reducedMotion || !preset.spring) {
      wasOpenRef.current = open;
      return;
    }

    const wasOpen = wasOpenRef.current;
    wasOpenRef.current = open;

    // Only animate on transitions
    if (open === wasOpen) {
      return;
    }

    ctrlRef.current?.stop();

    if (open) {
      // Expanding: header squishes down
      ctrlRef.current = animate(0, 1, {
        ...squishSpring(DEFAULT_EXPAND_DUR, DEFAULT_EXPAND_DUR, preset.bounce),
        onUpdate: (v) => {
          const scale = 1 - 0.05 * v;
          const pushY = v * 1;
          el.style.transform = `scale(${scale}) translateY(${pushY}px)`;
        },
      });
    } else {
      // Collapsing: spring back
      ctrlRef.current = animate(1, 0, {
        ...squishSpring(
          DEFAULT_COLLAPSE_DUR,
          DEFAULT_COLLAPSE_DUR,
          preset.bounce
        ),
        onUpdate: (v) => {
          const scale = 1 - 0.05 * v;
          const pushY = v * 1;
          el.style.transform = `scale(${scale}) translateY(${pushY}px)`;
        },
        onComplete: () => {
          el.style.transform = "";
        },
      });
    }

    return () => {
      ctrlRef.current?.stop();
    };
  }, [open, preset.bounce, preset.spring, reducedMotion, elRef]);
}

// ─── Body squish during morph ────────────────────────────────────────────────

export function useBodySquish(
  elRef: React.RefObject<HTMLElement | SVGElement | null>,
  open: boolean,
  preset: PresetConfig,
  reducedMotion: boolean
) {
  const wasOpenRef = React.useRef(false);
  const ctrlRef = React.useRef<ReturnType<typeof animate> | null>(null);

  React.useEffect(() => {
    const el = elRef.current;
    if (!el || reducedMotion || !preset.spring) {
      wasOpenRef.current = open;
      return;
    }

    const wasOpen = wasOpenRef.current;
    wasOpenRef.current = open;

    if (open === wasOpen) {
      return;
    }

    ctrlRef.current?.stop();

    const bScale = preset.bounce / 0.4;
    const isCollapse = !open;
    const compressY = (isCollapse ? 0.035 : 0.12) * bScale;
    const expandX = (isCollapse ? 0.018 : 0.06) * bScale;
    const dur = isCollapse ? DEFAULT_COLLAPSE_DUR : DEFAULT_EXPAND_DUR;

    ctrlRef.current = animate(0, 1, {
      ...squishSpring(dur, dur, preset.bounce),
      onUpdate: (v) => {
        const intensity = Math.sin(v * Math.PI);
        const sy = 1 - compressY * intensity;
        const sx = 1 + expandX * intensity;
        el.style.transformOrigin = "center top";
        el.style.transform = `scaleX(${sx}) scaleY(${sy})`;
      },
      onComplete: () => {
        el.style.transform = "";
        el.style.transformOrigin = "";
      },
    });

    return () => {
      ctrlRef.current?.stop();
    };
  }, [open, preset.bounce, preset.spring, reducedMotion, elRef]);
}

// ─── Error shake ─────────────────────────────────────────────────────────────

export function useErrorShake(
  elRef: React.RefObject<HTMLElement | null>,
  state: string,
  reducedMotion: boolean
) {
  const prevStateRef = React.useRef(state);
  const ctrlRef = React.useRef<ReturnType<typeof animate> | null>(null);

  React.useEffect(() => {
    const prev = prevStateRef.current;
    prevStateRef.current = state;

    if (state !== "error" || prev === "error" || reducedMotion) {
      return;
    }

    const el = elRef.current;
    if (!el) {
      return;
    }

    ctrlRef.current?.stop();
    ctrlRef.current = animate(0, 1, {
      duration: 0.4,
      ease: "easeOut",
      onUpdate: (v) => {
        const decay = 1 - v;
        const shake = Math.sin(v * Math.PI * 6) * decay * 3;
        el.style.transform = `translateX(${shake}px)`;
      },
      onComplete: () => {
        el.style.transform = "";
      },
    });

    return () => {
      ctrlRef.current?.stop();
    };
  }, [state, reducedMotion, elRef]);
}
