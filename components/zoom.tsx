"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const MIN = 1;
const MAX = 12;
const KEY = "accidents:cols";

/** null = responsive default (4 on mobile, 12 from md up). */
const ZoomContext = createContext<{
  cols: number | null;
  setCols: (n: number) => void;
}>({ cols: null, setCols: () => {} });

export function ZoomProvider({ children }: { children: React.ReactNode }) {
  const [cols, setColsState] = useState<number | null>(null);

  // Restore the last zoom level after hydration.
  useEffect(() => {
    const saved = Number(localStorage.getItem(KEY));
    if (saved >= MIN && saved <= MAX) setColsState(saved);
  }, []);

  function setCols(n: number) {
    const clamped = Math.min(MAX, Math.max(MIN, n));
    setColsState(clamped);
    localStorage.setItem(KEY, String(clamped));
  }

  return <ZoomContext value={{ cols, setCols }}>{children}</ZoomContext>;
}

export function useZoom() {
  return useContext(ZoomContext);
}

/** Current column count, resolving the responsive default from the screen width. */
function effectiveCols(cols: number | null) {
  if (cols) return cols;
  return window.matchMedia("(min-width: 768px)").matches ? 12 : 4;
}

export function ZoomButtons() {
  const { cols, setCols } = useZoom();
  const btn = "px-1 disabled:opacity-30";
  return (
    <div className="flex items-center gap-1 font-mono">
      <span className="text-muted-foreground">zoom:</span>
      <button
        type="button"
        aria-label="Zoom out"
        className={btn}
        disabled={cols === MAX}
        onClick={() => setCols(effectiveCols(cols) + 1)}
      >
        −
      </button>
      <button
        type="button"
        aria-label="Zoom in"
        className={btn}
        disabled={cols === MIN}
        onClick={() => setCols(effectiveCols(cols) - 1)}
      >
        +
      </button>
    </div>
  );
}

export function ZoomGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  const { cols } = useZoom();
  return (
    <div
      className={cn("grid gap-1", !cols && "grid-cols-4 md:grid-cols-12", className)}
      style={cols ? { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } : undefined}
    >
      {children}
    </div>
  );
}
