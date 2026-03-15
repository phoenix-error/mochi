"use client";

import { motion } from "motion/react";
import React from "react";
import ReactDOM from "react-dom";

import { getAsset, STATE_ICON } from "./assets";
import { useIsDocumentHidden } from "./hooks";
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

/* -------------------------------- Constants ------------------------------- */

const HEIGHT = 40;
const WIDTH = 350;
const DEFAULT_ROUNDNESS = 16;
const DURATION_MS = 600;
const PILL_PADDING = 10;
const BLUR_RATIO = 0.5;
const MIN_EXPAND_RATIO = 2.25;
const HEADER_EXIT_MS = DURATION_MS * 0.7;
const TOAST_LIFETIME = 4000;
const EXIT_DURATION = 600;
const SWIPE_DISMISS = 30;
const SWIPE_MAX = 20;
const AUTO_EXPAND_DELAY = TOAST_LIFETIME * 0.025;
const AUTO_COLLAPSE_DELAY = TOAST_LIFETIME - 2000;
const VISIBLE_TOASTS = 3;
const STACK_GAP = 18;
const EXPANDED_GAP = 12;

const SPRING = {
  type: "spring" as const,
  bounce: 0.25,
  duration: DURATION_MS / 1000,
};

const THEME_FILLS: Record<string, Record<string, string>> = {
  black: { light: "#1a1a1a", dark: "#f2f2f2" },
  white: { light: "#ffffff", dark: "#1a1a1a" },
  mocha: { light: "#3c2a21", dark: "#d5c4a1" },
} as const;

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

/* ----------------------------- GooeyDefs ---------------------------------- */

const GooeyDefs = React.memo(function GooeyDefs({
  filterId,
  blur,
}: {
  filterId: string;
  blur: number;
}) {
  return (
    <defs>
      <filter
        colorInterpolationFilters="sRGB"
        height="140%"
        id={filterId}
        width="140%"
        x="-20%"
        y="-20%"
      >
        <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation={blur} />
        <feColorMatrix
          in="blur"
          mode="matrix"
          result="goo"
          values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"
        />
        <feComposite in="SourceGraphic" in2="goo" operator="atop" />
      </filter>
    </defs>
  );
});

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
  removeToast: (toast: ToastT) => void;
  roundness: number;
  toast: ToastT;
  unstyled?: boolean;
}

const MochiToast = React.memo(function MochiToast({
  toast: t,
  position,
  fill,
  roundness,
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
}: MochiToastProps) {
  const pill = pillAlign(position);
  const expand = expandDir(position);

  const toastType = t.type as ToastTypes;
  const isCustom = Boolean(t.jsx || t.unstyled || unstyled);
  const dismissible = t.dismissible !== false;
  // Map "default"/"normal" to "success" for visual state (icon + color)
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

  // Auto-expand/collapse (Sileo-style autopilot)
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

  // Pill width measurement
  const [pillWidth, setPillWidth] = React.useState(0);
  const innerRef = React.useRef<HTMLDivElement>(null);
  const headerRef = React.useRef<HTMLDivElement>(null);
  const headerPadRef = React.useRef<number | null>(null);
  const pillRoRef = React.useRef<ResizeObserver | null>(null);
  const pillRafRef = React.useRef(0);
  const pillObservedRef = React.useRef<Element | null>(null);

  React.useLayoutEffect(() => {
    const el = innerRef.current;
    const header = headerRef.current;
    if (!(el && header)) {
      return;
    }
    if (headerPadRef.current === null) {
      const cs = getComputedStyle(header);
      headerPadRef.current =
        Number.parseFloat(cs.paddingLeft) + Number.parseFloat(cs.paddingRight);
    }
    const px = headerPadRef.current;
    const measure = () => {
      const w = el.scrollWidth + px + PILL_PADDING;
      if (w > PILL_PADDING) {
        setPillWidth((prev) => (prev === w ? prev : w));
      }
    };
    measure();

    if (!pillRoRef.current) {
      pillRoRef.current = new ResizeObserver(() => {
        cancelAnimationFrame(pillRafRef.current);
        pillRafRef.current = requestAnimationFrame(() => {
          const inner = innerRef.current;
          const pad = headerPadRef.current ?? 0;
          if (!inner) {
            return;
          }
          const w = inner.scrollWidth + pad + PILL_PADDING;
          if (w > PILL_PADDING) {
            setPillWidth((prev) => (prev === w ? prev : w));
          }
        });
      });
    }

    if (pillObservedRef.current !== el) {
      if (pillObservedRef.current) {
        pillRoRef.current.unobserve(pillObservedRef.current);
      }
      pillRoRef.current.observe(el);
      pillObservedRef.current = el;
    }
  }, [headerLayer.current.key]);

  React.useEffect(() => {
    return () => {
      cancelAnimationFrame(pillRafRef.current);
      pillRoRef.current?.disconnect();
    };
  }, []);

  // Content height measurement
  const [contentHeight, setContentHeight] = React.useState(0);
  const contentRef = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    if (!hasDesc) {
      setContentHeight(0);
      return;
    }
    const el = contentRef.current;
    if (!el) {
      return;
    }
    const measure = () => {
      const h = el.scrollHeight;
      setContentHeight((prev) => (prev === h ? prev : h));
    };
    measure();
    let rafId = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measure);
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [hasDesc]);

  // Timer logic
  const isDocumentHidden = useIsDocumentHidden();
  const remainingTime = React.useRef(duration);
  const closeTimerStartTimeRef = React.useRef(0);
  const lastCloseTimerStartTimeRef = React.useRef(0);

  React.useEffect(() => {
    remainingTime.current = duration;
  }, [duration]);

  const deleteToast = React.useCallback(() => {
    setExiting(true);
    setTimeout(() => {
      removeToast(t);
    }, EXIT_DURATION);
  }, [t, removeToast]);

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

  // Derived SVG values
  const resolvedRoundness = Math.max(0, roundness);
  const blur = resolvedRoundness * BLUR_RATIO;
  const filterId = `mochi-gooey-${t.id}`;

  const minExpanded = HEIGHT * MIN_EXPAND_RATIO;
  const rawExpanded = hasDesc
    ? Math.max(minExpanded, HEIGHT + contentHeight)
    : minExpanded;

  const frozenExpandedRef = React.useRef(rawExpanded);
  if (open) {
    frozenExpandedRef.current = rawExpanded;
  }

  const expanded = open ? rawExpanded : frozenExpandedRef.current;
  const svgHeight = hasDesc ? Math.max(expanded, minExpanded) : HEIGHT;
  const expandedContent = Math.max(0, expanded - HEIGHT);
  const resolvedPillWidth = Math.max(pillWidth || HEIGHT, HEIGHT);
  const pillHeight = HEIGHT + blur * 3;

  let pillX = 0;
  if (pill === "right") {
    pillX = WIDTH - resolvedPillWidth;
  } else if (pill === "center") {
    pillX = (WIDTH - resolvedPillWidth) / 2;
  }

  const pillAnimate = React.useMemo(
    () => ({
      x: pillX,
      width: resolvedPillWidth,
      height: open ? pillHeight : HEIGHT,
    }),
    [pillX, resolvedPillWidth, open, pillHeight]
  );

  const bodyAnimate = React.useMemo(
    () => ({
      height: open ? expandedContent : 0,
      opacity: open ? 1 : 0,
    }),
    [open, expandedContent]
  );

  const bodyTransition = React.useMemo(
    () => (open ? SPRING : { ...SPRING, bounce: 0 }),
    [open]
  );

  const pillTransition = React.useMemo(
    () => (ready ? SPRING : { duration: 0 }),
    [ready]
  );

  const viewBox = `0 0 ${WIDTH} ${svgHeight}`;
  const canvasStyle = React.useMemo<React.CSSProperties>(
    () => ({ filter: `url(#${filterId})` }),
    [filterId]
  );

  const rootStyle = React.useMemo<
    React.CSSProperties & Record<string, string>
  >(() => {
    let translateY = 0;
    if (open) {
      translateY = expand === "bottom" ? 3 : -3;
    }
    return {
      "--_h": `${open ? expanded : HEIGHT}px`,
      "--_pw": `${resolvedPillWidth}px`,
      "--_px": `${pillX}px`,
      "--_ht": `translateY(${translateY}px) scale(${open ? 0.9 : 1})`,
      "--_co": `${open ? 1 : 0}`,
    };
  }, [open, expanded, resolvedPillWidth, pillX, expand]);

  const handleEnter = React.useCallback(() => {
    onActiveChange?.();
    if (hasDesc && !isLoading && allowExpand) {
      setIsExpanded(true);
    }
  }, [hasDesc, isLoading, allowExpand, onActiveChange]);

  const handleLeave = React.useCallback(() => {
    setIsExpanded(false);
  }, []);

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
      data-edge={expand}
      data-exiting={exiting}
      data-expanded={open}
      data-mochi-toast=""
      data-position={pill}
      data-ready={ready}
      data-state={state}
      data-testid={t.testId}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onPointerDown={handlePointerDown}
      ref={buttonRef}
      style={rootStyle}
      type="button"
    >
      <div data-edge={expand} data-mochi-canvas="" style={canvasStyle}>
        <svg
          data-mochi-svg=""
          height={svgHeight}
          viewBox={viewBox}
          width={WIDTH}
        >
          <title>Notification</title>
          <GooeyDefs blur={blur} filterId={filterId} />
          <motion.rect
            animate={pillAnimate}
            data-mochi-pill=""
            fill={fill}
            initial={false}
            rx={resolvedRoundness}
            ry={resolvedRoundness}
            transition={pillTransition}
          />
          <motion.rect
            animate={bodyAnimate}
            data-mochi-body=""
            fill={fill}
            initial={false}
            rx={resolvedRoundness}
            ry={resolvedRoundness}
            transition={bodyTransition}
            width={WIDTH}
            y={HEIGHT}
          />
        </svg>
      </div>

      <div data-edge={expand} data-mochi-header="" ref={headerRef}>
        <div data-mochi-header-stack="">
          <div
            data-layer="current"
            data-mochi-header-inner=""
            key={headerLayer.current.key}
            ref={innerRef}
          >
            <div data-mochi-badge="" data-state={headerLayer.current.state}>
              {headerLayer.current.icon ?? stateIcon}
            </div>
            <span data-mochi-title="" data-state={headerLayer.current.state}>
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
              <div data-mochi-badge="" data-state={headerLayer.prev.state}>
                {headerLayer.prev.icon ??
                  (headerLayer.prev.state in STATE_ICON
                    ? STATE_ICON[
                        headerLayer.prev.state as keyof typeof STATE_ICON
                      ]
                    : null)}
              </div>
              <span data-mochi-title="" data-state={headerLayer.prev.state}>
                {headerLayer.prev.title}
              </span>
            </div>
          )}
        </div>
      </div>

      {hasDesc && (
        <div data-edge={expand} data-mochi-content="" data-visible={open}>
          <div data-mochi-description="" ref={contentRef}>
            {description}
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
        </div>
      )}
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
      roundness = DEFAULT_ROUNDNESS,
      customAriaLabel,
      containerAriaLabel = "Notifications",
    } = props;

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

    // Track the latest (most recently added) non-exiting toast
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

    // Compute offset styles for viewport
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
            ? count * HEIGHT + (count - 1) * EXPANDED_GAP
            : HEIGHT + Math.min(count - 1, VISIBLE_TOASTS - 1) * STACK_GAP;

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
                width: WIDTH,
                pointerEvents: "auto" as const,
              }}
            >
              {toastsForPosition.map((t, i) => {
                const indexFromFront = count - 1 - i;
                const isFront = indexFromFront === 0;
                const isVisible = !t.delete && indexFromFront < VISIBLE_TOASTS;
                const zIndex = count - indexFromFront;

                const expandedOffset = indexFromFront * (HEIGHT + EXPANDED_GAP);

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
                      removeToast={removeToast}
                      roundness={roundness}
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
  type ToasterProps,
  useMochi,
};
export type {
  Action,
  ToastClassnames,
  ToastColor,
  ToastToDismiss,
} from "./types";
