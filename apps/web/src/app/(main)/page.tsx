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
