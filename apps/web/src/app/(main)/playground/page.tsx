"use client";

import { toast } from "mochi";
import { motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const POSITIONS = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
] as const;

type Position = (typeof POSITIONS)[number];

type ToastType =
  | "default"
  | "success"
  | "error"
  | "warning"
  | "info"
  | "loading"
  | "promise"
  | "action"
  | "custom";

const TYPE_COLORS: Record<string, string> = {
  default: "bg-muted-foreground",
  success: "bg-emerald-500",
  error: "bg-red-500",
  warning: "bg-amber-500",
  info: "bg-blue-500",
  loading: "bg-muted",
  promise: "bg-violet-500",
  action: "bg-foreground",
  custom: "bg-gradient-to-br from-rose-400 to-amber-400",
};

interface PresetItem {
  fire: () => void;
  label: string;
  type: ToastType;
}

interface PresetGroup {
  items: PresetItem[];
  label: string;
}

const PRESET_GROUPS: PresetGroup[] = [
  {
    label: "Basic",
    items: [
      {
        label: "Default",
        type: "default",
        fire: () => toast("Event has been created"),
      },
      {
        label: "Description",
        type: "default",
        fire: () =>
          toast("Event created", {
            description: "Monday, January 3rd at 6:00 PM",
          }),
      },
    ],
  },
  {
    label: "Status",
    items: [
      {
        label: "Success",
        type: "success",
        fire: () => toast.success("Changes saved successfully"),
      },
      {
        label: "Error",
        type: "error",
        fire: () => toast.error("Something went wrong. Please try again."),
      },
      {
        label: "Warning",
        type: "warning",
        fire: () =>
          toast.warning("Storage almost full. Please upgrade your plan."),
      },
      {
        label: "Info",
        type: "info",
        fire: () => toast.info("New update available. Refresh to see changes."),
      },
    ],
  },
  {
    label: "Async",
    items: [
      {
        label: "Loading",
        type: "loading",
        fire: () => toast.loading("Loading data..."),
      },
      {
        label: "Promise",
        type: "promise",
        fire: () =>
          toast.promise(
            new Promise<string>((resolve) =>
              setTimeout(() => resolve("Done"), 2500)
            ),
            {
              loading: "Fetching data...",
              success: "Data loaded successfully!",
              error: "Failed to fetch data",
            }
          ),
      },
    ],
  },
  {
    label: "Interactive",
    items: [
      {
        label: "Action",
        type: "action",
        fire: () =>
          toast("File uploaded", {
            action: {
              label: "Undo",
              onClick: () => toast.info("Upload reverted"),
            },
          }),
      },
      {
        label: "Cancel",
        type: "action",
        fire: () =>
          toast("Confirm deletion?", {
            action: {
              label: "Delete",
              onClick: () => toast.error("Item deleted"),
            },
            cancel: {
              label: "Cancel",
              onClick: () => toast.info("Cancelled"),
            },
          }),
      },
      {
        label: "Custom JSX",
        type: "custom",
        fire: () =>
          toast.custom((t: string | number) => (
            <div className="flex items-center gap-3 rounded-xl bg-foreground px-4 py-3 text-background text-sm shadow-lg">
              <span>🍡</span>
              <span className="font-medium">Custom toast content!</span>
              <button
                className="ml-2 cursor-pointer rounded-lg bg-white/20 px-2 py-0.5 text-xs transition-colors hover:bg-white/30"
                onClick={() => toast.dismiss(t)}
                type="button"
              >
                Close
              </button>
            </div>
          )),
      },
    ],
  },
];

const POSITION_MAP: Record<Position, { x: string; y: string }> = {
  "top-left": { x: "left-1.5", y: "top-1.5" },
  "top-center": { x: "left-1/2 -translate-x-1/2", y: "top-1.5" },
  "top-right": { x: "right-1.5", y: "top-1.5" },
  "bottom-left": { x: "left-1.5", y: "bottom-1.5" },
  "bottom-center": { x: "left-1/2 -translate-x-1/2", y: "bottom-1.5" },
  "bottom-right": { x: "right-1.5", y: "bottom-1.5" },
};

const ease = [0.25, 0.46, 0.45, 0.94] as const;

const PlaygroundPage = () => {
  const [message, setMessage] = useState("Hello from Mochi!");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<ToastType>("default");
  const [position, setPosition] = useState<Position>("top-right");
  const [duration, setDuration] = useState(4000);
  const [richColors, setRichColors] = useState(false);
  const [closeButton, setCloseButton] = useState(false);
  const [actionLabel, setActionLabel] = useState("");

  const fireCustomToast = () => {
    const options: {
      action?: { label: string; onClick: () => void };
      closeButton?: boolean;
      description?: string;
      duration: number;
      position: Position;
      richColors?: boolean;
    } = {
      position,
      duration,
    };

    if (description) {
      options.description = description;
    }

    if (richColors) {
      options.richColors = true;
    }

    if (closeButton) {
      options.closeButton = true;
    }

    if (actionLabel) {
      options.action = {
        label: actionLabel,
        onClick: () => toast.success(`"${actionLabel}" clicked`),
      };
    }

    switch (type) {
      case "success":
        toast.success(message, options);
        break;
      case "error":
        toast.error(message, options);
        break;
      case "warning":
        toast.warning(message, options);
        break;
      case "info":
        toast.info(message, options);
        break;
      case "loading":
        toast.loading(message, options);
        break;
      case "promise":
        toast.promise(
          new Promise<string>((resolve) =>
            setTimeout(() => resolve("Done"), 2500)
          ),
          {
            loading: message || "Loading...",
            success: "Completed!",
            error: "Failed",
            duration,
          }
        );
        break;
      default:
        toast(message, options);
        break;
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-8 py-10 sm:py-14">
      {/* Header */}
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        initial={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.5, ease }}
      >
        <p className="font-medium text-[11px] text-muted uppercase tracking-[0.2em]">
          Playground
        </p>
        <h1 className="mt-2 font-semibold text-2xl tracking-tight sm:text-3xl">
          Try every flavor<span className="text-muted">.</span>
        </h1>
        <p className="mt-1.5 max-w-lg text-muted-foreground text-sm leading-relaxed">
          Fire preset toasts or craft your own with the builder.
        </p>
      </motion.div>

      {/* Two-column layout */}
      <div className="grid flex-1 items-start gap-8 lg:grid-cols-[280px_1fr]">
        {/* ── Left: Preset groups ── */}
        <motion.aside
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-1 lg:sticky lg:top-8"
          initial={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.5, delay: 0.06, ease }}
        >
          {PRESET_GROUPS.map((group, gi) => (
            <div key={group.label}>
              <p className="px-1 pt-3 pb-1.5 font-medium text-[10px] text-muted uppercase tracking-[0.15em]">
                {group.label}
              </p>
              <div className="flex flex-col gap-0.5">
                {group.items.map((preset, pi) => (
                  <motion.button
                    animate={{ opacity: 1, x: 0 }}
                    className="group flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-all hover:bg-accent/70 active:scale-[0.98]"
                    initial={{ opacity: 0, x: -8 }}
                    key={preset.label}
                    onClick={preset.fire}
                    transition={{
                      duration: 0.3,
                      delay: 0.1 + gi * 0.06 + pi * 0.03,
                      ease,
                    }}
                    type="button"
                  >
                    <span
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        TYPE_COLORS[preset.type]
                      )}
                    />
                    <span className="font-medium text-[13px] text-muted-foreground transition-colors group-hover:text-foreground">
                      {preset.label}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          ))}

          {/* Dismiss all — separate at bottom */}
          <div className="mt-2 border-border/60 border-t pt-2">
            <button
              className="group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-all hover:bg-accent/70 active:scale-[0.98]"
              onClick={() => toast.dismiss()}
              type="button"
            >
              <svg
                className="size-3 shrink-0 text-muted transition-colors group-hover:text-foreground"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <title>Dismiss</title>
                <line x1="18" x2="6" y1="6" y2="18" />
                <line x1="6" x2="18" y1="6" y2="18" />
              </svg>
              <span className="font-medium text-[13px] text-muted-foreground transition-colors group-hover:text-foreground">
                Dismiss All
              </span>
            </button>
          </div>
        </motion.aside>

        {/* ── Right: Builder card ── */}
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-border/60 bg-accent/20 p-5 sm:p-7"
          initial={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.5, delay: 0.1, ease }}
        >
          <div className="mb-6">
            <h2 className="font-semibold text-base tracking-tight">
              Custom Builder
            </h2>
            <p className="mt-0.5 text-muted-foreground text-xs">
              Customize every detail and fire your own
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            {/* Left column — text inputs */}
            <div className="flex flex-col gap-5">
              <Field label="Message">
                <input
                  className="h-10 w-full rounded-xl border border-border bg-background/60 px-3.5 font-mono text-foreground text-xs outline-none transition-all placeholder:text-muted focus:border-muted-foreground focus:bg-background/80 focus:ring-1 focus:ring-border"
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Toast message..."
                  value={message}
                />
              </Field>

              <Field label="Description">
                <input
                  className="h-10 w-full rounded-xl border border-border bg-background/60 px-3.5 font-mono text-foreground text-xs outline-none transition-all placeholder:text-muted focus:border-muted-foreground focus:bg-background/80 focus:ring-1 focus:ring-border"
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description..."
                  value={description}
                />
              </Field>

              <Field label="Action Button">
                <input
                  className="h-10 w-full rounded-xl border border-border bg-background/60 px-3.5 font-mono text-foreground text-xs outline-none transition-all placeholder:text-muted focus:border-muted-foreground focus:bg-background/80 focus:ring-1 focus:ring-border"
                  onChange={(e) => setActionLabel(e.target.value)}
                  placeholder="e.g. Undo"
                  value={actionLabel}
                />
              </Field>

              <Field label={`Duration — ${(duration / 1000).toFixed(1)}s`}>
                <div className="px-0.5">
                  <input
                    className="playground-range w-full"
                    max={10_000}
                    min={1000}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    step={500}
                    type="range"
                    value={duration}
                  />
                  <div className="mt-1 flex justify-between text-[10px] text-muted">
                    <span>1s</span>
                    <span>10s</span>
                  </div>
                </div>
              </Field>
            </div>

            {/* Right column — selectors & toggles */}
            <div className="flex flex-col gap-5">
              <Field label="Type">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      "default",
                      "success",
                      "error",
                      "warning",
                      "info",
                      "loading",
                      "promise",
                    ] as const
                  ).map((t) => (
                    <button
                      className={cn(
                        "relative cursor-pointer rounded-xl px-3 py-2 font-medium text-[11px] transition-all active:scale-95",
                        type === t
                          ? "bg-foreground text-background shadow-sm"
                          : "bg-background/50 text-muted-foreground hover:bg-background/80 hover:text-foreground"
                      )}
                      key={t}
                      onClick={() => setType(t)}
                      type="button"
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            type === t ? "bg-background/50" : TYPE_COLORS[t]
                          )}
                        />
                        {t}
                      </span>
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Position">
                <PositionPicker onChange={setPosition} value={position} />
              </Field>

              <div className="flex items-center gap-5 pt-1">
                <Toggle
                  checked={richColors}
                  label="Rich Colors"
                  onChange={setRichColors}
                />
                <Toggle
                  checked={closeButton}
                  label="Close Button"
                  onChange={setCloseButton}
                />
              </div>
            </div>
          </div>

          {/* Fire button */}
          <div className="mt-7 flex items-center gap-3 border-border/60 border-t pt-6">
            <button
              className="group relative h-11 cursor-pointer overflow-hidden rounded-2xl bg-foreground px-7 font-medium text-background text-sm transition-all hover:shadow-foreground/10 hover:shadow-lg active:scale-[0.97]"
              onClick={fireCustomToast}
              type="button"
            >
              <span className="relative z-10 flex items-center gap-2">
                <svg
                  className="size-3.5 transition-transform group-hover:rotate-[-8deg] group-hover:scale-110"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <title>Fire</title>
                  <path d="M12 2C6.5 7 4 11 4 14a8 8 0 0 0 16 0c0-3-2.5-7-8-12Z" />
                </svg>
                Fire Toast
              </span>
            </button>
            <span className="hidden text-[11px] text-muted sm:block">
              or press{" "}
              <kbd className="rounded-md border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[10px]">
                Enter
              </kbd>
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

/* -------------------------------- Sub-components -------------------------------- */

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col gap-2">
    <label className="font-medium text-[11px] text-muted-foreground uppercase tracking-wider">
      {label}
    </label>
    {children}
  </div>
);

const Toggle = ({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) => (
  <button
    className="group flex cursor-pointer items-center gap-2.5"
    onClick={() => onChange(!checked)}
    type="button"
  >
    <div
      className={cn(
        "relative h-[22px] w-10 rounded-full border transition-colors",
        checked
          ? "border-foreground/20 bg-foreground"
          : "border-border bg-background/60"
      )}
    >
      <motion.div
        animate={{ x: checked ? 18 : 2 }}
        className="absolute top-[2px] h-4 w-4 rounded-full bg-background shadow-sm"
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
    </div>
    <span className="font-medium text-muted-foreground text-xs transition-colors group-hover:text-foreground">
      {label}
    </span>
  </button>
);

const PositionPicker = ({
  value,
  onChange,
}: {
  value: Position;
  onChange: (p: Position) => void;
}) => (
  <div className="relative h-28 w-full rounded-2xl border border-border bg-background/50 p-1">
    {/* Mini screen frame */}
    <div className="relative h-full w-full rounded-xl border border-border/80 border-dashed">
      {POSITIONS.map((p) => {
        const coords = POSITION_MAP[p];
        const isActive = value === p;
        return (
          <button
            aria-label={`Position: ${p.replace("-", " ")}`}
            className={cn(
              "absolute cursor-pointer transition-all",
              coords.x,
              coords.y
            )}
            key={p}
            onClick={() => onChange(p)}
            type="button"
          >
            <motion.div
              animate={{
                scale: isActive ? 1 : 0.75,
                opacity: isActive ? 1 : 0.4,
              }}
              className={cn(
                "flex items-center gap-1 rounded-lg px-2 py-1",
                isActive
                  ? "bg-foreground shadow-foreground/10 shadow-md"
                  : "bg-muted hover:bg-muted-foreground/30"
              )}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >
              <div
                className={cn(
                  "h-1 rounded-full transition-colors",
                  isActive ? "w-5 bg-background" : "w-3 bg-foreground/50"
                )}
              />
              <div
                className={cn(
                  "h-1 rounded-full transition-colors",
                  isActive ? "w-3 bg-background/50" : "w-2 bg-foreground/30"
                )}
              />
            </motion.div>
          </button>
        );
      })}
    </div>
  </div>
);

export default PlaygroundPage;
