"use client";

import { AnimatePresence, easeOut, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";

const NAV_LINKS = [
  { href: "/playground", label: "Playground", external: false },
  { href: "/docs", label: "Docs", external: false },
  {
    href: "https://github.com",
    label: "GitHub",
    external: true,
  },
] as const;

export const Nav = () => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <nav className="flex items-center justify-between py-6">
        <Link
          className="flex items-center gap-2.5 transition-opacity hover:opacity-70"
          href="/"
        >
          <span className="font-semibold text-sm tracking-tight">Mochi</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 sm:flex">
          {NAV_LINKS.map((link) =>
            link.external ? (
              <a
                className="block rounded-full px-3 py-2.5 font-medium text-muted-foreground text-xs leading-none transition-colors hover:text-foreground"
                href={link.href}
                key={link.href}
                rel="noopener noreferrer"
                target="_blank"
              >
                {link.label}
              </a>
            ) : (
              <Link
                className="block rounded-full px-3 py-2.5 font-medium text-muted-foreground text-xs leading-none transition-colors hover:text-foreground"
                href={link.href}
                key={link.href}
              >
                {link.label}
              </Link>
            )
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground sm:hidden"
          onClick={() => setOpen(true)}
          type="button"
        >
          <svg
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <title>Menu</title>
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="6" y2="6" />
            <line x1="4" x2="20" y1="18" y2="18" />
          </svg>
        </button>
      </nav>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.button
              animate={{ opacity: 1 }}
              aria-label="Close menu"
              className="fixed inset-0 z-50 bg-black/5 backdrop-blur sm:hidden"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              onClick={close}
              transition={{ duration: 0.4, ease: easeOut }}
              type="button"
            />

            {/* Panel */}
            <motion.div
              animate={{ opacity: 1, x: 0 }}
              className="fixed top-2 right-2 bottom-2 z-50 flex w-64 flex-col justify-between rounded-2xl border border-border bg-background p-2 sm:hidden"
              exit={{ opacity: 0, x: "50%" }}
              initial={{ opacity: 0, x: "50%" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((link) =>
                  link.external ? (
                    <a
                      className="flex h-8 items-center rounded-xl px-2 font-medium text-muted-foreground text-xs transition-colors hover:bg-accent hover:text-foreground"
                      href={link.href}
                      key={link.href}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      className="flex h-8 items-center rounded-xl px-2 font-medium text-muted-foreground text-xs transition-colors hover:bg-accent hover:text-foreground"
                      href={link.href}
                      key={link.href}
                      onClick={close}
                    >
                      {link.label}
                    </Link>
                  )
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
