# Install Command Typing Animation — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the static `npm install mochi` code block with an animated typing effect supporting npm, pnpm, yarn, and bun via tabs.

**Architecture:** Uses `motion-plus/react`'s `Typewriter` component for character-by-character typing with intelligent backspacing on text change. Tabs with a `motion` `layoutId` animated indicator control the active package manager. No custom animation logic needed.

**Tech Stack:** React 19, Motion (`motion-plus/react` Typewriter), Tailwind CSS 4

---

### Task 1: Install `motion-plus` dependency

**Files:**
- Modify: `apps/web/package.json`

**Step 1: Install the package**

Run: `cd apps/web && pnpm add motion-plus`

**Step 2: Verify installation**

Run: `cd apps/web && pnpm ls motion-plus`
Expected: Shows motion-plus in dependencies

**Step 3: Commit**

```bash
git add apps/web/package.json pnpm-lock.yaml
git commit -m "chore: add motion-plus for Typewriter component"
```

---

### Task 2: Create the `InstallCommand` component

**Files:**
- Create: `apps/web/src/components/install-command.tsx`

**Step 1: Create the component**

```tsx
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
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(MANAGERS[active].command);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-accent/50 p-0.5">
        {MANAGERS.map((mgr, i) => (
          <button
            key={mgr.id}
            className="relative cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors"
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
        className="group flex h-10 cursor-pointer items-center gap-3 rounded-xl bg-accent pr-3 pl-4 font-medium text-sm transition-all active:scale-[0.98]"
        onClick={handleCopy}
        type="button"
      >
        <span className="select-none font-mono text-muted-foreground">$</span>
        <span className="font-mono text-[13px] text-foreground">
          <Typewriter speed="fast" backspace="character">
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
```

**Step 2: Verify it compiles**

Run: `cd apps/web && npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```bash
git add apps/web/src/components/install-command.tsx
git commit -m "feat: add InstallCommand component with Typewriter animation and tabs"
```

---

### Task 3: Integrate into the homepage

**Files:**
- Modify: `apps/web/src/app/(main)/page.tsx`

**Step 1: Replace the inline install button with the new component**

1. Remove the `useState` import (no longer used in page), remove `toast` import
2. Add: `import { InstallCommand } from "@/components/install-command";`
3. Remove the `copied` state and `handleCopy` function
4. Replace lines 52-96 (the `{/* Install */}` comment through closing `</button>`) with: `<InstallCommand />`

The resulting page.tsx:

```tsx
"use client";

import { motion } from "motion/react";
import Link from "next/link";

import { Button } from "@/components/button";
import { InstallCommand } from "@/components/install-command";
import { fireToast, HOMEPAGE_BUTTONS } from "@/lib/toast-demos";

const ease = [0.25, 0.46, 0.45, 0.94] as const;

const Page = () => {
  return (
    <>
      {/* Hero */}
      <main className="-mt-10 flex flex-1 flex-col items-center justify-center">
        <motion.h1
          animate={{ opacity: 1, y: 0 }}
          className="font-semibold text-7xl tracking-tighter sm:text-8xl"
          initial={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.6, ease }}
        >
          Mochi<span className="text-muted">.</span>
        </motion.h1>

        <motion.p
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 max-w-md text-center text-[15px] text-muted-foreground leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.6, delay: 0.08, ease }}
        >
          A lightweight, beautiful toast notification library for React. Simple
          API, rich features, zero fuss.
        </motion.p>

        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 flex flex-col items-center gap-5"
          initial={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.6, delay: 0.16, ease }}
        >
          <InstallCommand />

          {/* Links */}
          <div className="flex items-center gap-5">
            <Link
              className="font-medium text-muted-foreground text-xs transition-colors hover:text-foreground"
              href="/docs"
            >
              Documentation
            </Link>
            <a
              className="flex items-center gap-1.5 font-medium text-muted-foreground text-xs transition-colors hover:text-foreground"
              href="https://github.com"
              rel="noopener noreferrer"
              target="_blank"
            >
              GitHub
              <svg
                className="size-3"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <title>Arrow</title>
                <line x1="5" x2="19" y1="12" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>
          </div>
        </motion.div>
      </main>

      {/* Bottom — interactive demo */}
      <motion.div
        animate={{ opacity: 1 }}
        className="flex flex-col items-center gap-3 pb-8"
        initial={{ opacity: 0 }}
        transition={{ duration: 0.6, delay: 0.35 }}
      >
        <p className="font-medium text-[11px] text-muted uppercase tracking-widest">
          Try it
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 px-6">
          {HOMEPAGE_BUTTONS.map((btn) => (
            <Button key={btn.type} onClick={() => fireToast(btn.type)}>
              {btn.label}
            </Button>
          ))}
        </div>
      </motion.div>
    </>
  );
};

export default Page;
```

**Step 2: Run the dev server and verify visually**

Run: `cd apps/web && pnpm dev`
Expected: Homepage loads, typing animation plays on load, tabs switch with erase-then-retype

**Step 3: Run linter**

Run: `pnpm dlx ultracite fix`
Expected: All files formatted

**Step 4: Commit**

```bash
git add apps/web/src/app/(main)/page.tsx
git commit -m "feat: integrate InstallCommand into homepage, replacing static install button"
```
