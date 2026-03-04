"use client";

import { toast } from "mochi";
import type { CSSProperties } from "react";

const container: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "100vh",
  padding: "2rem",
  gap: "2rem",
};

const heading: CSSProperties = {
  fontSize: "2.5rem",
  fontWeight: 700,
  letterSpacing: "-0.025em",
};

const subtitle: CSSProperties = {
  fontSize: "1.125rem",
  color: "#666",
  marginTop: "-1rem",
};

const grid: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "0.75rem",
  width: "100%",
  maxWidth: "640px",
};

const button: CSSProperties = {
  padding: "0.625rem 1.25rem",
  borderRadius: "0.5rem",
  border: "1px solid #e2e2e2",
  background: "#fff",
  fontSize: "0.875rem",
  fontWeight: 500,
  cursor: "pointer",
  transition: "background 150ms ease, border-color 150ms ease",
};

const destructiveButton: CSSProperties = {
  ...button,
  background: "#fef2f2",
  borderColor: "#fecaca",
  color: "#991b1b",
};

const simulateAsync = (shouldResolve = true): Promise<string> =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldResolve) {
        resolve("Data loaded successfully");
      } else {
        reject(new Error("Something went wrong"));
      }
    }, 2000);
  });

const Page = () => {
  return (
    <main style={container}>
      <h1 style={heading}>Mochi Toast Demo</h1>
      <p style={subtitle}>Click a button to trigger a toast notification.</p>

      <div style={grid}>
        <button
          onClick={() => toast("This is a default toast")}
          style={button}
          type="button"
        >
          Default
        </button>

        <button
          onClick={() => toast.success("Action completed successfully")}
          style={button}
          type="button"
        >
          Success
        </button>

        <button
          onClick={() => toast.error("Something went wrong")}
          style={button}
          type="button"
        >
          Error
        </button>

        <button
          onClick={() => toast.warning("Careful, this is a warning")}
          style={button}
          type="button"
        >
          Warning
        </button>

        <button
          onClick={() => toast.info("Here is some useful info")}
          style={button}
          type="button"
        >
          Info
        </button>

        <button
          onClick={() => toast.loading("Loading data...")}
          style={button}
          type="button"
        >
          Loading
        </button>

        <button
          onClick={() =>
            toast.promise(simulateAsync(), {
              loading: "Fetching data...",
              success: "Data fetched!",
              error: "Failed to fetch data",
            })
          }
          style={button}
          type="button"
        >
          Promise
        </button>

        <button
          onClick={() =>
            toast("File deleted", {
              action: {
                label: "Undo",
                onClick: () => toast.success("Restored!"),
              },
            })
          }
          style={button}
          type="button"
        >
          With Action
        </button>

        <button
          onClick={() =>
            toast("Event created", {
              description: "Monday, January 3rd at 6:00 PM",
            })
          }
          style={button}
          type="button"
        >
          With Description
        </button>

        <button
          onClick={() => toast.dismiss()}
          style={destructiveButton}
          type="button"
        >
          Dismiss All
        </button>
      </div>
    </main>
  );
};

export default Page;
