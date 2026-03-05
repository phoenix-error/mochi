"use client";

import { toast } from "mochi";
import { useState } from "react";
import { tokenize } from "sugar-high";
import { Button } from "@/components/button";
import { TOKEN_COLORS } from "@/lib/token-colors";

const DEMOS: Record<string, () => void> = {
  default: () => toast("Event has been created"),
  success: () => toast.success("Action completed successfully"),
  error: () => toast.error("Something went wrong"),
  warning: () => toast.warning("Careful, this is a warning"),
  info: () => toast.info("Here is some useful info"),
  description: () =>
    toast("Event created", {
      description: "Monday, January 3rd at 6:00 PM",
    }),
  action: () =>
    toast("File deleted", {
      action: { label: "Undo", onClick: () => toast.success("Restored!") },
    }),
  promise: () =>
    toast.promise(
      new Promise<string>((resolve) =>
        setTimeout(() => resolve("Data loaded"), 2000)
      ),
      {
        loading: "Fetching data...",
        success: "Data fetched!",
        error: "Failed to fetch",
      }
    ),
  richColors: () => toast.success("Action completed", { richColors: true }),
  customDuration: () =>
    toast("This stays for 10 seconds", { duration: 10_000 }),
  dismiss: () => {
    const id = toast("This will be dismissed programmatically");
    setTimeout(() => toast.dismiss(id), 2000);
  },
};

interface CodePreviewProps {
  actions: { label: string; id: string }[];
  code: string;
}

export const CodePreview = ({ code, actions }: CodePreviewProps) => {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const tokens = tokenize(code);

  return (
    <div className="mb-6 overflow-hidden rounded-xl border border-border transition-colors duration-150">
      {/* Tabs */}
      <div className="flex items-center border-border border-b bg-accent/40 transition-colors duration-150">
        {(["preview", "code"] as const).map((t) => (
          <button
            className={`-mb-px h-10 cursor-pointer border-b-2 px-4 font-medium text-[12px] transition-colors duration-150 ${
              tab === t
                ? "border-foreground text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            key={t}
            onClick={() => setTab(t)}
            type="button"
          >
            {t === "preview" ? "Preview" : "Code"}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === "preview" ? (
        <div className="flex flex-wrap items-center justify-center gap-2 px-6 py-10">
          {actions.map((action) => (
            <Button key={action.id} onClick={() => DEMOS[action.id]?.()}>
              {action.label}
            </Button>
          ))}
        </div>
      ) : (
        <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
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
        </pre>
      )}
    </div>
  );
};
