"use client";

import { animate } from "motion";
import React from "react";
import ReactDOM from "react-dom";
import { getAsset, STATE_ICON } from "./assets";
import { useIsDocumentHidden } from "./hooks";
import { morphPath, morphPathCenter, PH } from "./morph-path";
import type { PresetConfig } from "./presets";
import { resolvePreset } from "./presets";
import { ToastState, toast } from "./state";
import "./styles.css";
import {
  type ExternalToast,
  isAction,
  type Position,
  type ToasterProps,
  type ToastT,
  type ToastToDismiss,
  type ToastTypes,
} from "./types";
import {
  useBodySquish,
  useErrorShake,
  useExpandSquish,
  useLandingSquish,
} from "./use-squish";

/* -------------------------------- Constants ------------------------------- */

const DURATION_MS = 600;
const HEADER_EXIT_MS = DURATION_MS * 0.7;
const TOAST_LIFETIME = 4000;
const EXIT_DURATION = 600;
const SWIPE_DISMISS = 30;
const SWIPE_MAX = 20;
const AUTO_EXPAND_DELAY = TOAST_LIFETIME * 0.025;
const VISIBLE_TOASTS = 3;
const STACK_GAP = 18;
const EXPANDED_GAP = 12;
const PRE_DISMISS_COLLAPSE_MS = 900;
const PRE_DISMISS_DELAY_MS = 800;

const THEME_FILLS: Record<string, Record<string, string>> = {
  black: { light: "#1a1a1a", dark: "#f2f2f2" },
  white: { light: "#ffffff", dark: "#1a1a1a" },
  mocha: { light: "#3c2a21", dark: "#d5c4a1" },
} as const;

/* ----------------------------- Reduced Motion ------------------------------ */

function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(() => {
    if (typeof window === "undefined") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    setReduced(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return reduced;
}

/* -------------------------------- Helpers --------------------------------- */

function pillAlign(pos: Position) {
  if (pos.includes("right")) {
    return "right";
  }
  if (pos.includes("center")) {
    return "center";
  }
  return "left";
}

function expandDir(pos: Position) {
  return pos.startsWith("top") ? ("bottom" as const) : ("top" as const);
}

/* --------------------------------- Toast ---------------------------------- */

interface MochiToastProps {
  autoCollapseDelayMs?: number;
  autoExpandDelayMs?: number;
  canExpand: boolean;
  duration?: number;
  expanded: boolean;
  fill: string;
  icons?: ToasterProps["icons"];
  interacting: boolean;
  onActiveChange?: () => void;
  position: Position;
  preset: PresetConfig;
  reducedMotion: boolean;
  removeToast: (toast: ToastT) => void;
  toast: ToastT;
  unstyled?: boolean;
}

const MochiToast = React.memo(function MochiToast({
  toast: t,
  position,
  fill,
  removeToast,
  duration: durationFromToaster,
  expanded: toasterExpanded,
  interacting,
  icons,
  unstyled,
  canExpand,
  autoExpandDelayMs,
  autoCollapseDelayMs,
  onActiveChange,
  preset,
  reducedMotion,
}: MochiToastProps) {
  const pill = pillAlign(position);
  const expand = expandDir(position);
  const isRight = pill === "right";
  const isCenter = pill === "center";

  const toastType = t.type as ToastTypes;
  const isCustom = Boolean(t.jsx || t.unstyled || unstyled);
  const dismissible = t.dismissible !== false;
  const visualState: string =
    !toastType || toastType === "default" || toastType === "normal"
      ? "success"
      : toastType;
  const isLoading = visualState === "loading";

  const duration = React.useMemo(
    () => t.duration || durationFromToaster || TOAST_LIFETIME,
    [t.duration, durationFromToaster]
  );

  // View state
  const title = typeof t.title === "function" ? t.title() : t.title;
  const description =
    typeof t.description === "function" ? t.description() : t.description;
  const hasDesc =
    Boolean(description) || Boolean(t.action && isAction(t.action));
  const icon =
    t.icon ?? icons?.[toastType] ?? getAsset(visualState as ToastTypes);
  const state = visualState;

  // Header layer transitions
  const headerKey = `${state}-${typeof title === "string" ? title : "node"}`;
  const [headerLayer, setHeaderLayer] = React.useState<{
    current: {
      key: string;
      state: string;
      title: React.ReactNode;
      icon: React.ReactNode;
    };
    prev: {
      key: string;
      state: string;
      title: React.ReactNode;
      icon: React.ReactNode;
    } | null;
  }>({
    current: { key: headerKey, state, title, icon },
    prev: null,
  });

  React.useLayoutEffect(() => {
    setHeaderLayer((prev) => {
      if (prev.current.key === headerKey) {
        if (prev.current.title === title && prev.current.icon === icon) {
          return prev;
        }
        return { ...prev, current: { key: headerKey, state, title, icon } };
      }
      return {
        prev: prev.current,
        current: { key: headerKey, state, title, icon },
      };
    });
  }, [headerKey, state, title, icon]);

  const headerExitRef = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (!headerLayer.prev) {
      return;
    }
    if (headerExitRef.current) {
      clearTimeout(headerExitRef.current);
    }
    headerExitRef.current = window.setTimeout(() => {
      headerExitRef.current = null;
      setHeaderLayer((s) => ({ ...s, prev: null }));
    }, HEADER_EXIT_MS);
    return () => {
      if (headerExitRef.current) {
        clearTimeout(headerExitRef.current);
        headerExitRef.current = null;
      }
    };
  }, [headerLayer.prev]);

  // Expand/collapse
  const [isExpanded, setIsExpanded] = React.useState(false);
  const allowExpand = isLoading ? false : canExpand;
  const open = hasDesc && isExpanded && allowExpand && !isLoading;

  // Auto-expand/collapse
  const autoExpandRef = React.useRef<number | null>(null);
  const autoCollapseRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (!hasDesc) {
      return;
    }
    if (autoExpandRef.current) {
      clearTimeout(autoExpandRef.current);
    }
    if (autoCollapseRef.current) {
      clearTimeout(autoCollapseRef.current);
    }
    if (!allowExpand) {
      setIsExpanded(false);
      return;
    }
    if (autoExpandDelayMs == null && autoCollapseDelayMs == null) {
      return;
    }
    const expandDelay = autoExpandDelayMs ?? 0;
    const collapseDelay = autoCollapseDelayMs ?? 0;

    if (expandDelay > 0) {
      autoExpandRef.current = window.setTimeout(
        () => setIsExpanded(true),
        expandDelay
      );
    } else {
      setIsExpanded(true);
    }

    if (collapseDelay > 0) {
      autoCollapseRef.current = window.setTimeout(
        () => setIsExpanded(false),
        collapseDelay
      );
    }

    return () => {
      if (autoExpandRef.current) {
        clearTimeout(autoExpandRef.current);
      }
      if (autoCollapseRef.current) {
        clearTimeout(autoCollapseRef.current);
      }
    };
  }, [hasDesc, allowExpand, autoExpandDelayMs, autoCollapseDelayMs]);

  // Ready state (entry animation)
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    const raf = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Exiting state
  const [exiting, setExiting] = React.useState(false);

  // ── DOM refs ────────────────────────────────────────────────────────────
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const headerRef = React.useRef<HTMLDivElement>(null);
  // ── Dimension measurement (goey-toast pattern) ─────────────────────────
  const dimsRef = React.useRef({ pw: 0, bw: 0, th: 0 });
  const aDims = React.useRef({ pw: 0, bw: 0, th: 0 });
  const [dims, setDims] = React.useState({ pw: 0, bw: 0, th: 0 });

  React.useEffect(() => {
    dimsRef.current = dims;
  }, [dims]);

  const measure = React.useCallback(() => {
    if (!(headerRef.current && contentRef.current)) {
      return;
    }
    const wr = wrapperRef.current;
    const savedW = wr?.style.width ?? "";
    const savedOv = contentRef.current.style.overflow;
    const savedMH = contentRef.current.style.maxHeight;
    const savedCW = contentRef.current.style.width;

    // Clear constraints for accurate measurement
    if (wr) {
      wr.style.width = "";
    }
    contentRef.current.style.overflow = "";
    contentRef.current.style.maxHeight = "";
    contentRef.current.style.width = "";

    const cs = getComputedStyle(contentRef.current);
    const paddingX =
      Number.parseFloat(cs.paddingLeft) + Number.parseFloat(cs.paddingRight);
    const pw = headerRef.current.offsetWidth + paddingX;
    const bw = contentRef.current.offsetWidth;
    const th = contentRef.current.offsetHeight;

    // Restore constraints
    if (wr) {
      wr.style.width = savedW;
    }
    contentRef.current.style.overflow = savedOv;
    contentRef.current.style.maxHeight = savedMH;
    contentRef.current.style.width = savedCW;

    dimsRef.current = { pw, bw, th };
    setDims({ pw, bw, th });
  }, []);

  // Measure on prop changes
  React.useLayoutEffect(() => {
    measure();
    const t = setTimeout(measure, 100);
    return () => clearTimeout(t);
  }, [headerLayer.current.key, open, description, t.action, measure]);

  // ResizeObserver for content changes
  React.useEffect(() => {
    if (!contentRef.current) {
      return;
    }
    const ro = new ResizeObserver(() => measure());
    ro.observe(contentRef.current);
    return () => ro.disconnect();
  }, [measure]);

  // ── Flush: constrain wrapper/content during morph ──────────────────────
  const flush = React.useCallback(() => {
    const { pw: p, bw: b, th: h } = aDims.current;
    if (p <= 0 || b <= 0 || h <= 0) {
      return;
    }
    const tVal = Math.max(0, Math.min(1, morphTRef.current));

    // Update SVG path
    const pathFn = isCenter ? morphPathCenter : morphPath;
    morphPathElRef.current?.setAttribute("d", pathFn(p, b, h, tVal));

    if (tVal >= 1) {
      // Fully expanded: clear all constraints
      if (wrapperRef.current) {
        wrapperRef.current.style.width = "";
      }
      if (contentRef.current) {
        contentRef.current.style.width = "";
        contentRef.current.style.minWidth = "";
        contentRef.current.style.overflow = "";
        contentRef.current.style.maxHeight = "";
        contentRef.current.style.clipPath = "";
      }
    } else if (tVal > 0) {
      // Morphing: lock content + clip
      const pillW = Math.min(p, b);
      const currentW = pillW + (b - pillW) * tVal;
      const currentH = PH + (h - PH) * tVal;
      if (wrapperRef.current) {
        wrapperRef.current.style.width = `${currentW}px`;
      }
      if (contentRef.current) {
        contentRef.current.style.width = `${b}px`;
        contentRef.current.style.minWidth = "";
        contentRef.current.style.overflow = "hidden";
        contentRef.current.style.maxHeight = `${currentH}px`;
        const clip = b - currentW;
        // Right-aligned: clip from left (content is scaleX(-1) flipped)
        // Left-aligned: clip from right
        contentRef.current.style.clipPath = isRight
          ? `inset(0 0 0 ${clip}px)`
          : `inset(0 ${clip}px 0 0)`;
      }
    } else {
      // Collapsed: constrain to pill
      const pillW = Math.min(p, b);
      if (wrapperRef.current) {
        wrapperRef.current.style.width = `${pillW}px`;
      }
      if (contentRef.current) {
        contentRef.current.style.width = "";
        // Override CSS min-width when collapsed
        contentRef.current.style.minWidth = "0";
        contentRef.current.style.clipPath = "";
        contentRef.current.style.overflow = "hidden";
        contentRef.current.style.maxHeight = `${PH}px`;
      }
    }
  }, [isCenter, isRight]);

  // ── SVG path morphing ──────────────────────────────────────────────────
  const morphPathElRef = React.useRef<SVGPathElement | null>(null);
  const morphTRef = React.useRef(0);
  const morphCtrlRef = React.useRef<ReturnType<typeof animate> | null>(null);

  // Drive morph animation when open changes
  React.useEffect(() => {
    morphCtrlRef.current?.stop();

    if (reducedMotion) {
      morphTRef.current = open ? 1 : 0;
      aDims.current = { ...dimsRef.current };
      flush();
      return;
    }

    const from = morphTRef.current;
    const to = open ? 1 : 0;
    if (from === to) {
      aDims.current = { ...dimsRef.current };
      flush();
      return;
    }

    const duration = open ? 0.6 : 0.9;
    const transition = preset.spring
      ? {
          type: "spring" as const,
          duration,
          bounce: open ? preset.bounce : preset.bounce * 0.875,
        }
      : { duration, ease: [0.4, 0, 0.2, 1] as const };
    morphCtrlRef.current = animate(from, to, {
      ...transition,
      onUpdate: (v: number) => {
        morphTRef.current = v;
        aDims.current = { ...dimsRef.current };
        flush();
      },
      onComplete: () => {
        morphTRef.current = to;
        aDims.current = { ...dimsRef.current };
        flush();
      },
    });
  }, [open, preset.bounce, preset.spring, reducedMotion, flush]);

  // Update path when dimensions change
  React.useLayoutEffect(() => {
    aDims.current = { ...dimsRef.current };
    flush();
  }, [dims, flush]);

  // ── Squish animations ──────────────────────────────────────────────────
  // Separate ref so squish transform doesn't clobber wrapper's scaleX(-1)
  const squishRef = React.useRef<HTMLDivElement>(null);
  useLandingSquish(squishRef, ready, preset, reducedMotion);
  useExpandSquish(headerRef, open, preset, reducedMotion);
  useBodySquish(squishRef, open, preset, reducedMotion);
  useErrorShake(squishRef, state, reducedMotion);

  // Timer logic
  const isDocumentHidden = useIsDocumentHidden();
  const remainingTime = React.useRef(duration);
  const closeTimerStartTimeRef = React.useRef(0);
  const lastCloseTimerStartTimeRef = React.useRef(0);

  React.useEffect(() => {
    remainingTime.current = duration;
  }, [duration]);

  // Pre-dismiss collapse
  const preDismissRef = React.useRef(false);

  const deleteToast = React.useCallback(() => {
    if (open && !preDismissRef.current) {
      preDismissRef.current = true;
      setIsExpanded(false);
      setTimeout(() => {
        setExiting(true);
        setTimeout(() => {
          removeToast(t);
        }, EXIT_DURATION);
      }, PRE_DISMISS_COLLAPSE_MS + PRE_DISMISS_DELAY_MS);
      return;
    }
    setExiting(true);
    setTimeout(() => {
      removeToast(t);
    }, EXIT_DURATION);
  }, [t, removeToast, open]);

  React.useEffect(() => {
    if (
      (t.promise && toastType === "loading") ||
      t.duration === Number.POSITIVE_INFINITY ||
      t.type === "loading"
    ) {
      return;
    }
    let timeoutId: NodeJS.Timeout;

    const pauseTimer = () => {
      if (lastCloseTimerStartTimeRef.current < closeTimerStartTimeRef.current) {
        const elapsedTime = Date.now() - closeTimerStartTimeRef.current;
        remainingTime.current -= elapsedTime;
      }
      lastCloseTimerStartTimeRef.current = Date.now();
    };

    const startTimer = () => {
      if (remainingTime.current === Number.POSITIVE_INFINITY) {
        return;
      }
      closeTimerStartTimeRef.current = Date.now();
      timeoutId = setTimeout(() => {
        t.onAutoClose?.(t);
        deleteToast();
      }, remainingTime.current);
    };

    if (toasterExpanded || interacting || isDocumentHidden || open) {
      pauseTimer();
    } else {
      startTimer();
    }

    return () => clearTimeout(timeoutId);
  }, [
    toasterExpanded,
    interacting,
    t,
    toastType,
    isDocumentHidden,
    deleteToast,
    open,
  ]);

  React.useEffect(() => {
    if (t.delete) {
      deleteToast();
      t.onDismiss?.(t);
    }
  }, [deleteToast, t.delete]);

  // Swipe handling
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const pointerStartRef = React.useRef<number | null>(null);

  const swipeHandlersRef = React.useRef<{
    onMove: (e: PointerEvent) => void;
    onUp: (e: PointerEvent) => void;
  } | null>(null);

  const deleteToastRef = React.useRef(deleteToast);
  deleteToastRef.current = deleteToast;
  const onDismissRef = React.useRef(t.onDismiss);
  onDismissRef.current = t.onDismiss;

  if (!swipeHandlersRef.current) {
    const handlers = {
      onMove: (e: PointerEvent) => {
        const el = buttonRef.current;
        if (pointerStartRef.current === null || !el) {
          return;
        }
        const dy = e.clientY - pointerStartRef.current;
        const sign = dy > 0 ? 1 : -1;
        const clamped = Math.min(Math.abs(dy), SWIPE_MAX) * sign;
        el.style.transform = `translateY(${clamped}px)`;
      },
      onUp: (e: PointerEvent) => {
        const el = buttonRef.current;
        if (pointerStartRef.current === null || !el) {
          return;
        }
        const dy = e.clientY - pointerStartRef.current;
        pointerStartRef.current = null;
        el.style.transform = "";
        el.removeEventListener("pointermove", handlers.onMove);
        el.removeEventListener("pointerup", handlers.onUp);
        if (Math.abs(dy) > SWIPE_DISMISS) {
          onDismissRef.current?.(t);
          deleteToastRef.current();
        }
      },
    };
    swipeHandlersRef.current = handlers;
  }

  const handlePointerDown = React.useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (exiting || !dismissible) {
        return;
      }
      if (e.button === 2) {
        return;
      }
      const target = e.target as HTMLElement;
      if (target.closest("[data-mochi-action-button]")) {
        return;
      }
      pointerStartRef.current = e.clientY;
      e.currentTarget.setPointerCapture(e.pointerId);
      const el = buttonRef.current;
      const h = swipeHandlersRef.current;
      if (el && h) {
        el.addEventListener("pointermove", h.onMove, { passive: true });
        el.addEventListener("pointerup", h.onUp, { passive: true });
      }
    },
    [exiting, dismissible]
  );

  const handleEnter = React.useCallback(() => {
    onActiveChange?.();
    if (hasDesc && !isLoading && allowExpand) {
      setIsExpanded(true);
    }
  }, [hasDesc, isLoading, allowExpand, onActiveChange]);

  const handleLeave = React.useCallback(() => {
    setIsExpanded(false);
  }, []);

  // ── Wrapper style: scaleX(-1) for right alignment ──────────────────────
  const wrapperStyle = React.useMemo<React.CSSProperties>(() => {
    if (isCenter) {
      return { margin: "0 auto" };
    }
    if (isRight) {
      return { marginLeft: "auto", transform: "scaleX(-1)" };
    }
    return {};
  }, [isCenter, isRight]);

  // Content style: counter-flip for right alignment
  // textAlign "right" ensures the header-stack (inline-flex) aligns with the
  // SVG pill after the double scaleX(-1) flip (wrapper + content-inner).
  const contentStyle = React.useMemo<React.CSSProperties>(() => {
    if (isRight) {
      return { transform: "scaleX(-1)", textAlign: "right" };
    }
    return {};
  }, [isRight]);

  // Custom rendering bypass
  if (isCustom) {
    return (
      <div
        data-exiting={exiting}
        data-mochi-toast=""
        data-position={position}
        data-ready={ready}
        data-state={state}
        data-testid={t.testId}
      >
        {t.jsx ?? (typeof t.title === "function" ? t.title() : t.title)}
      </div>
    );
  }

  const resolvedState = headerLayer.current.state;
  const stateIcon =
    resolvedState in STATE_ICON
      ? STATE_ICON[resolvedState as keyof typeof STATE_ICON]
      : null;

  return (
    <button
      className={t.className}
      data-exiting={exiting}
      data-mochi-toast=""
      data-ready={ready}
      data-state={state}
      data-testid={t.testId}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onPointerDown={handlePointerDown}
      ref={buttonRef}
      type="button"
    >
      <div data-mochi-squish="" ref={squishRef}>
        <div data-mochi-wrapper="" ref={wrapperRef} style={wrapperStyle}>
          {/* SVG background — absolute, behind content */}
          <svg aria-hidden data-mochi-svg="">
            <title>Notification</title>
            <path fill={fill} ref={morphPathElRef} />
          </svg>

          {/* Content — natural flow, padding centers within pill */}
          <div
            data-expanded={open || undefined}
            data-mochi-content=""
            ref={contentRef}
          >
            <div data-mochi-content-inner="" style={contentStyle}>
              <div data-mochi-header-stack="">
                <div
                  data-layer="current"
                  data-mochi-header-inner=""
                  key={headerLayer.current.key}
                  ref={headerRef}
                >
                  <div
                    data-mochi-badge=""
                    data-state={headerLayer.current.state}
                  >
                    {headerLayer.current.icon ?? stateIcon}
                  </div>
                  <span
                    data-mochi-title=""
                    data-state={headerLayer.current.state}
                  >
                    {headerLayer.current.title}
                  </span>
                </div>
                {headerLayer.prev && (
                  <div
                    data-exiting="true"
                    data-layer="prev"
                    data-mochi-header-inner=""
                    key={headerLayer.prev.key}
                  >
                    <div
                      data-mochi-badge=""
                      data-state={headerLayer.prev.state}
                    >
                      {headerLayer.prev.icon ??
                        (headerLayer.prev.state in STATE_ICON
                          ? STATE_ICON[
                              headerLayer.prev.state as keyof typeof STATE_ICON
                            ]
                          : null)}
                    </div>
                    <span
                      data-mochi-title=""
                      data-state={headerLayer.prev.state}
                    >
                      {headerLayer.prev.title}
                    </span>
                  </div>
                )}
              </div>

              {/* Description + action (visible when expanded) */}
              {hasDesc && (
                <div data-mochi-body="" data-visible={open}>
                  {description && (
                    <div data-mochi-desc-text="">{description}</div>
                  )}
                  {t.action && isAction(t.action) && (
                    <a
                      data-mochi-action-button=""
                      data-state={state}
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (isAction(t.action)) {
                          t.action.onClick(
                            e as unknown as React.MouseEvent<HTMLButtonElement>
                          );
                          if (!e.defaultPrevented) {
                            deleteToast();
                          }
                        }
                      }}
                    >
                      {isAction(t.action) ? t.action.label : null}
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </button>
  );
});

/* -------------------------------- useMochi -------------------------------- */

function useMochi() {
  const [activeToasts, setActiveToasts] = React.useState<ToastT[]>([]);

  React.useEffect(() => {
    return ToastState.subscribe((toast) => {
      if ((toast as ToastToDismiss).dismiss) {
        setTimeout(() => {
          ReactDOM.flushSync(() => {
            setActiveToasts((toasts) =>
              toasts.filter((t) => t.id !== toast.id)
            );
          });
        });
        return;
      }

      setTimeout(() => {
        ReactDOM.flushSync(() => {
          setActiveToasts((toasts) => {
            const indexOfExistingToast = toasts.findIndex(
              (t) => t.id === toast.id
            );

            if (indexOfExistingToast !== -1) {
              return [
                ...toasts.slice(0, indexOfExistingToast),
                { ...toasts[indexOfExistingToast], ...toast },
                ...toasts.slice(indexOfExistingToast + 1),
              ];
            }

            return [toast, ...toasts];
          });
        });
      });
    });
  }, []);

  return {
    toasts: activeToasts,
  };
}

/* ------------------------------- useResolvedTheme ------------------------- */

function useResolvedTheme(
  theme: "light" | "dark" | "system" | undefined
): "light" | "dark" {
  const [resolved, setResolved] = React.useState<"light" | "dark">(() => {
    if (theme === "light" || theme === "dark") {
      return theme;
    }
    if (typeof window === "undefined") {
      return "light";
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  React.useEffect(() => {
    if (theme === "light" || theme === "dark") {
      setResolved(theme);
      return;
    }
    if (typeof window === "undefined") {
      return;
    }
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) =>
      setResolved(e.matches ? "dark" : "light");
    setResolved(mq.matches ? "dark" : "light");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  return resolved;
}

/* --------------------------------- Toaster -------------------------------- */

const Toaster = React.forwardRef<HTMLElement, ToasterProps>(
  function Toaster(props, ref) {
    const {
      id,
      position = "bottom-right",
      hotkey = ["altKey", "KeyT"],
      className,
      offset,
      theme = "light",
      color = "white",
      duration,
      style,
      toastOptions,
      icons,
      fill: fillProp,
      customAriaLabel,
      containerAriaLabel = "Notifications",
      preset: presetProp,
    } = props;

    const reducedMotion = useReducedMotion();
    const presetConfig = React.useMemo(
      () => resolvePreset(presetProp as Parameters<typeof resolvePreset>[0]),
      [presetProp]
    );

    const [toasts, setToasts] = React.useState<ToastT[]>([]);
    const resolvedTheme = useResolvedTheme(theme);
    const resolvedFill =
      fillProp ??
      THEME_FILLS[color]?.[resolvedTheme] ??
      THEME_FILLS.white[resolvedTheme];

    const filteredToasts = React.useMemo(() => {
      if (id) {
        return toasts.filter((toast) => toast.toasterId === id);
      }
      return toasts.filter((toast) => !toast.toasterId);
    }, [toasts, id]);

    const possiblePositions = React.useMemo(() => {
      return Array.from(
        new Set(
          [position].concat(
            filteredToasts
              .filter((toast): toast is ToastT & { position: Position } =>
                Boolean(toast.position)
              )
              .map((toast) => toast.position)
          )
        )
      );
    }, [filteredToasts, position]);

    const [expanded, setExpanded] = React.useState(false);
    const [interacting, setInteracting] = React.useState(false);
    const [activeId, setActiveId] = React.useState<string | number | undefined>(
      undefined
    );

    const latestId = React.useMemo(() => {
      for (let i = filteredToasts.length - 1; i >= 0; i--) {
        if (!filteredToasts[i].delete) {
          return filteredToasts[i].id;
        }
      }
      return undefined;
    }, [filteredToasts]);

    React.useEffect(() => {
      setActiveId(latestId);
    }, [latestId]);

    const hotkeyLabel = hotkey
      .join("+")
      .replace(/Key/g, "")
      .replace(/Digit/g, "");

    const removeToast = React.useCallback((toastToRemove: ToastT) => {
      setToasts((toasts) => {
        if (!toasts.find((toast) => toast.id === toastToRemove.id)?.delete) {
          ToastState.dismiss(toastToRemove.id);
        }
        return toasts.filter(({ id }) => id !== toastToRemove.id);
      });
    }, []);

    React.useEffect(() => {
      return ToastState.subscribe((toast) => {
        if ((toast as ToastToDismiss).dismiss) {
          requestAnimationFrame(() => {
            setToasts((toasts) =>
              toasts.map((t) =>
                t.id === toast.id ? { ...t, delete: true } : t
              )
            );
          });
          return;
        }

        setTimeout(() => {
          ReactDOM.flushSync(() => {
            setToasts((toasts) => {
              const indexOfExistingToast = toasts.findIndex(
                (t) => t.id === toast.id
              );

              if (indexOfExistingToast !== -1) {
                return [
                  ...toasts.slice(0, indexOfExistingToast),
                  { ...toasts[indexOfExistingToast], ...toast },
                  ...toasts.slice(indexOfExistingToast + 1),
                ];
              }

              return [...toasts, toast];
            });
          });
        });
      });
    }, [toasts]);

    React.useEffect(() => {
      if (toasts.length <= 1) {
        setExpanded(false);
      }
    }, [toasts]);

    React.useEffect(() => {
      const handleKeyDown = (event: KeyboardEvent) => {
        const isHotkeyPressed =
          hotkey.length > 0 &&
          hotkey.every(
            (key) =>
              (event as unknown as Record<string, boolean>)[key] ||
              event.code === key
          );

        if (isHotkeyPressed) {
          setExpanded(true);
        }

        if (event.code === "Escape") {
          setExpanded(false);
        }
      };
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }, [hotkey]);

    const viewportStyle = React.useMemo(() => {
      if (offset === undefined) {
        return style;
      }
      const s: Record<string, string> = {};
      const px = (v: string | number) => (typeof v === "number" ? `${v}px` : v);

      if (typeof offset === "number" || typeof offset === "string") {
        const val = px(offset);
        s.top = val;
        s.right = val;
        s.bottom = val;
        s.left = val;
      } else if (typeof offset === "object") {
        if (offset.top !== undefined) {
          s.top = px(offset.top);
        }
        if (offset.right !== undefined) {
          s.right = px(offset.right);
        }
        if (offset.bottom !== undefined) {
          s.bottom = px(offset.bottom);
        }
        if (offset.left !== undefined) {
          s.left = px(offset.left);
        }
      }

      return { ...s, ...style } as React.CSSProperties;
    }, [offset, style]);

    return (
      <section
        aria-atomic="false"
        aria-label={customAriaLabel ?? `${containerAriaLabel} ${hotkeyLabel}`}
        aria-live="polite"
        aria-relevant="additions text"
        ref={ref}
        suppressHydrationWarning
        tabIndex={-1}
      >
        {possiblePositions.map((pos) => {
          if (!filteredToasts.length) {
            return null;
          }

          const toastsForPosition = filteredToasts.filter(
            (t) => (!t.position && pos === position) || t.position === pos
          );

          if (!toastsForPosition.length) {
            return null;
          }

          const count = toastsForPosition.length;
          const liftDir = pos.startsWith("top") ? 1 : -1;
          const viewportHeight = expanded
            ? count * PH + (count - 1) * EXPANDED_GAP
            : PH + Math.min(count - 1, VISIBLE_TOASTS - 1) * STACK_GAP;

          return (
            <section
              className={className}
              data-color={color}
              data-expanded={expanded || undefined}
              data-mochi-viewport=""
              data-position={pos}
              data-theme={resolvedTheme}
              key={pos}
              onMouseEnter={() => {
                setExpanded(true);
              }}
              onMouseLeave={() => {
                if (!interacting) {
                  setExpanded(false);
                  setActiveId(latestId);
                }
              }}
              onPointerDown={() => setInteracting(true)}
              onPointerUp={() => setInteracting(false)}
              style={{
                ...viewportStyle,
                height: viewportHeight,
                pointerEvents: "auto" as const,
              }}
            >
              {toastsForPosition.map((t, i) => {
                const indexFromFront = count - 1 - i;
                const isFront = indexFromFront === 0;
                const isVisible = !t.delete && indexFromFront < VISIBLE_TOASTS;
                const zIndex = count - indexFromFront;

                const expandedOffset = indexFromFront * (PH + EXPANDED_GAP);

                const stackTransform = expanded
                  ? `translateY(${liftDir * expandedOffset}px)`
                  : isFront
                    ? "none"
                    : `translateY(${liftDir * indexFromFront * STACK_GAP}px) scale(${1 - indexFromFront * 0.05})`;

                const toastDuration =
                  t.duration ||
                  toastOptions?.duration ||
                  duration ||
                  TOAST_LIFETIME;
                const isLoadingType = t.type === "loading";
                const expandDelay = isLoadingType
                  ? undefined
                  : AUTO_EXPAND_DELAY;
                const collapseDelay = isLoadingType
                  ? undefined
                  : Math.max(0, toastDuration - 2000);

                const canExpandToast =
                  count <= 1 ||
                  (expanded && (activeId === undefined || activeId === t.id)) ||
                  (!expanded && isFront);

                return (
                  <div
                    key={t.id}
                    style={{
                      position: "absolute" as const,
                      top: pos.startsWith("top") ? 0 : undefined,
                      bottom: pos.startsWith("bottom") ? 0 : undefined,
                      right: pos.endsWith("right") ? 0 : undefined,
                      left: pos.endsWith("left") ? 0 : undefined,
                      zIndex,
                      transform: stackTransform,
                      transformOrigin: pos.startsWith("top")
                        ? "center top"
                        : "center bottom",
                      transition:
                        "transform 400ms cubic-bezier(0.21, 1.02, 0.73, 1), opacity 300ms ease",
                      opacity: isVisible ? 1 : 0,
                      pointerEvents: isVisible
                        ? ("auto" as const)
                        : ("none" as const),
                    }}
                  >
                    <MochiToast
                      autoCollapseDelayMs={
                        canExpandToast ? collapseDelay : undefined
                      }
                      autoExpandDelayMs={
                        canExpandToast ? expandDelay : undefined
                      }
                      canExpand={canExpandToast}
                      duration={toastOptions?.duration ?? duration}
                      expanded={expanded}
                      fill={resolvedFill}
                      icons={icons}
                      interacting={interacting}
                      onActiveChange={() => setActiveId(t.id)}
                      position={pos}
                      preset={presetConfig}
                      reducedMotion={reducedMotion}
                      removeToast={removeToast}
                      toast={t}
                      unstyled={toastOptions?.unstyled}
                    />
                  </div>
                );
              })}
            </section>
          );
        })}
      </section>
    );
  }
);

export {
  toast,
  Toaster,
  type ExternalToast,
  type ToastT,
  type ToastToDismiss,
  type ToasterProps,
  useMochi,
};
export type { AnimationPresetName, PresetConfig } from "./presets";
export { animationPresets } from "./presets";
export type {
  Action,
  AnimationPreset,
  ToastClassnames,
  ToastColor,
  ToastToDismiss,
} from "./types";
