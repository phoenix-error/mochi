"use client";

import { Toaster } from "mochi";
import Link from "next/link";
import type { ReactNode } from "react";
import "mochi/styles.css";

import { Nav } from "@/components/nav";

const MainLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-background text-foreground">
      <Toaster position="top-right" />

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6">
        <Nav />

        <div className="flex flex-1 flex-col">{children}</div>

        <footer className="flex items-center justify-between border-border border-t py-6">
          <span className="text-muted-foreground text-xs">
            Mochi — MIT License
          </span>
          <Link
            className="text-muted-foreground text-xs transition-colors hover:text-foreground"
            href="/docs"
          >
            Documentation &rarr;
          </Link>
        </footer>
      </div>
    </div>
  );
};

export default MainLayout;
