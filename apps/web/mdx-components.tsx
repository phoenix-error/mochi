import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { tokenize } from "sugar-high";

import { TOKEN_COLORS } from "@/lib/token-colors";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children }) => (
      <h1 className="mt-0 mb-6 font-semibold text-2xl tracking-tight">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="mt-12 mb-4 font-semibold text-lg tracking-tight first:mt-0">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-8 mb-3 font-semibold text-sm tracking-tight">
        {children}
      </h3>
    ),
    p: ({ children }) => (
      <p className="mb-4 text-[14px] text-prose leading-relaxed transition-colors duration-150">
        {children}
      </p>
    ),
    a: ({ href, children }) => {
      const isExternal = href?.startsWith("http");
      if (isExternal) {
        return (
          <a
            className="text-foreground underline decoration-muted underline-offset-2 transition-colors duration-150 hover:decoration-foreground"
            href={href}
            rel="noopener noreferrer"
            target="_blank"
          >
            {children}
          </a>
        );
      }
      return (
        <Link
          className="text-foreground underline decoration-muted underline-offset-2 transition-colors duration-150 hover:decoration-foreground"
          href={href ?? "#"}
        >
          {children}
        </Link>
      );
    },
    ul: ({ children }) => (
      <ul className="mb-4 list-disc space-y-1.5 pl-5 text-[14px] text-prose leading-relaxed transition-colors duration-150">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="mb-4 list-decimal space-y-1.5 pl-5 text-[14px] text-prose leading-relaxed transition-colors duration-150">
        {children}
      </ol>
    ),
    li: ({ children }) => <li>{children}</li>,
    code: ({ children, className }) => {
      const isBlock = className?.includes("language-");
      if (isBlock && typeof children === "string") {
        const tokens = tokenize(children);
        return (
          <code>
            {tokens.map(([type, value], i) => {
              const color = TOKEN_COLORS[type];
              if (!color) {
                return value;
              }
              return (
                <span key={`${i}-${type}`} style={{ color }}>
                  {value}
                </span>
              );
            })}
          </code>
        );
      }
      return (
        <code className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-[13px] text-prose transition-colors duration-150">
          {children}
        </code>
      );
    },
    pre: ({ children }) => (
      <div className="mb-6 overflow-hidden rounded-xl border border-border transition-colors duration-150">
        <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
          {children}
        </pre>
      </div>
    ),
    blockquote: ({ children }) => (
      <blockquote className="mb-4 border-border border-l-2 pl-4 text-muted-foreground italic transition-colors duration-150">
        {children}
      </blockquote>
    ),
    hr: () => (
      <hr className="my-10 border-border transition-colors duration-150" />
    ),
    strong: ({ children }) => (
      <strong className="font-semibold text-foreground transition-colors duration-150">
        {children}
      </strong>
    ),
    table: ({ children }) => (
      <div className="mb-6 overflow-x-auto rounded-xl border border-border transition-colors duration-150">
        <table className="w-full text-[13px]">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-accent text-foreground transition-colors duration-150">
        {children}
      </thead>
    ),
    th: ({ children }) => (
      <th className="border-border border-b px-4 py-2.5 text-left font-semibold transition-colors duration-150">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="border-border border-b px-4 py-2.5 text-prose transition-colors duration-150 last:border-b-0">
        {children}
      </td>
    ),
    tr: ({ children }) => <tr className="last:*:border-b-0">{children}</tr>,
    ...components,
  };
}
