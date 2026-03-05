"use client";

import { toast } from "mochi";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/button";
import { fireToast, HOMEPAGE_BUTTONS } from "@/lib/toast-demos";

const ease = [0.25, 0.46, 0.45, 0.94] as const;

const Page = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText("npm install mochi");
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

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
          {/* Install */}
          <button
            className="group flex h-10 cursor-pointer items-center gap-3 rounded-xl bg-accent pr-3 pl-4 font-medium text-sm transition-all active:scale-[0.98]"
            onClick={handleCopy}
            type="button"
          >
            <span className="select-none font-mono text-muted-foreground">
              $
            </span>
            <span className="font-mono text-[13px] text-foreground">
              npm install mochi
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
