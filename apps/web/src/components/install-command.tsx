"use client";

import { toast } from "mochi";
import { motion } from "motion/react";
import { Typewriter } from "motion-plus/react";
import { useState } from "react";

const MANAGERS = [
  { id: "npm", command: "npm install mochi" },
  { id: "pnpm", command: "pnpm add mochi" },
  { id: "yarn", command: "yarn add mochi" },
  { id: "bun", command: "bun add mochi" },
] as const;

export const InstallCommand = () => {
  const [active, setActive] = useState(3);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(MANAGERS[active].command);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-accent/50 p-0.5">
        {MANAGERS.map((mgr, i) => (
          <button
            aria-pressed={active === i}
            className="relative cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors"
            key={mgr.id}
            onClick={() => setActive(i)}
            type="button"
          >
            {active === i && (
              <motion.span
                className="absolute inset-0 rounded-md bg-accent"
                layoutId="install-tab"
                transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
              />
            )}
            <span
              className={`relative z-10 ${active === i ? "text-foreground" : "text-muted-foreground"}`}
            >
              {mgr.id}
            </span>
          </button>
        ))}
      </div>

      {/* Command */}
      <button
        aria-label={copied ? "Copied!" : `Copy ${MANAGERS[active].command}`}
        className="group flex h-10 w-[275px] cursor-pointer items-center gap-3 rounded-xl bg-accent pr-3 pl-4 font-medium text-sm transition-all active:scale-[0.98]"
        onClick={handleCopy}
        type="button"
      >
        <span className="select-none font-mono text-muted-foreground">$</span>
        <span className="w-[225px] font-mono text-[13px] text-foreground">
          <Typewriter backspace="character" speed="fast">
            {MANAGERS[active].command}
          </Typewriter>
        </span>
        <span className="flex size-6 items-center justify-center rounded-lg bg-accent text-muted-foreground transition-colors group-hover:bg-accent-hover">
          {copied ? (
            <svg
              fill="none"
              height="12"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
              width="12"
            >
              <title>Copied</title>
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg
              fill="none"
              height="12"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              width="12"
            >
              <title>Copy</title>
              <rect height="14" rx="2" ry="2" width="14" x="8" y="8" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </svg>
          )}
        </span>
      </button>
    </div>
  );
};
