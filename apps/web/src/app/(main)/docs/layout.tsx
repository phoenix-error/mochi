"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type NavLink = { href: string; label: string };
type NavGroup = { heading: string; children: NavLink[] };
type NavItem = NavLink | NavGroup;

const NAV_ITEMS: NavItem[] = [
  {
    heading: "Basics",
    children: [{ href: "/docs", label: "Getting Started" }],
  },
  {
    heading: "API",
    children: [
      { href: "/docs/api", label: "toast()" },
      { href: "/docs/api/toaster", label: "Toaster" },
    ],
  },
  {
    heading: "Guides",
    children: [{ href: "/docs/styling", label: "Styling" }],
  },
];

const flattenLinks = (items: NavItem[]): NavLink[] =>
  items.flatMap((item) => ("heading" in item ? item.children : [item]));

const DocNavLink = ({
  href,
  label,
  isActive,
  className,
}: NavLink & { isActive: boolean; className?: string }) => {
  return (
    <Link
      className={`rounded-lg px-3 py-1.5 font-medium text-[13px] transition-colors ${
        isActive
          ? "bg-accent text-foreground"
          : "text-muted-foreground hover:text-foreground"
      } ${className ?? ""}`}
      href={href}
    >
      {label}
    </Link>
  );
};

const DocsLayout = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();

  return (
    <div className="flex flex-1 flex-col pb-24 md:flex-row">
      {/* Mobile docs nav */}
      <nav className="-ml-1 flex gap-1.5 overflow-x-auto pt-4 md:hidden">
        {flattenLinks(NAV_ITEMS).map((link) => (
          <DocNavLink
            className="shrink-0"
            href={link.href}
            isActive={pathname === link.href}
            key={link.href}
            label={link.label}
          />
        ))}
      </nav>

      {/* Desktop sidebar */}
      <aside className="hidden w-44 shrink-0 overflow-visible pt-4 pr-8 md:block">
        <nav className="sticky top-8 -ml-3 flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            if ("heading" in item) {
              return (
                <div
                  className="mt-4 flex flex-col gap-0.5 first:mt-0"
                  key={item.heading}
                >
                  <span className="px-3 py-1.5 font-medium text-[11px] text-muted uppercase tracking-wider">
                    {item.heading}
                  </span>
                  {item.children.map((child) => (
                    <DocNavLink
                      href={child.href}
                      isActive={pathname === child.href}
                      key={child.href}
                      label={child.label}
                    />
                  ))}
                </div>
              );
            }
            return (
              <DocNavLink
                href={item.href}
                isActive={pathname === item.href}
                key={item.href}
                label={item.label}
              />
            );
          })}
        </nav>
      </aside>

      {/* MDX Content */}
      <main className="min-w-0 flex-1 pt-4">{children}</main>
    </div>
  );
};

export default DocsLayout;
