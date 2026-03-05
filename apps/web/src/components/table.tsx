import type { ReactNode } from "react";

interface TableProps {
  headers: string[];
  rows: (string | ReactNode)[][];
}

export const Table = ({ headers, rows }: TableProps) => {
  return (
    <div className="mb-6 overflow-hidden rounded-xl border border-border transition-colors duration-150">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-border border-b bg-accent/40 transition-colors duration-150">
            {headers.map((h) => (
              <th
                className="px-4 py-2.5 text-left font-medium text-[11px] text-muted-foreground uppercase tracking-wider transition-colors duration-150"
                key={h}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              className="border-border border-t transition-colors duration-150 first:border-t-0"
              key={`row-${i.toString()}`}
            >
              {row.map((cell, j) => (
                <td
                  className={`px-4 py-2.5 align-top transition-colors duration-150 ${j === 0 ? "font-medium font-mono text-[12px] text-foreground" : "text-prose"}`}
                  key={`cell-${i.toString()}-${j.toString()}`}
                >
                  {cell ?? "\u2014"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
