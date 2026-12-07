"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const MIN_COLS = 1;
const MAX_COLS = 24;
/** Gap sizes in px; the default is no gap. */
const GAPS = [0, 1, 2, 4, 8, 16, 32, 64];
const DEFAULT_GAP = 0;
const COLS_KEY = "accidents:cols";
const GAP_KEY = "accidents:gap";
const ASPECT_KEY = "accidents:aspect";

export const ASPECTS = {
  square: "1:1",
  portrait: "3:4",
  auto: "auto",
} as const;
export type Aspect = keyof typeof ASPECTS;
const DEFAULT_ASPECT: Aspect = "portrait";

const ZoomContext = createContext<{
  /** null = responsive default (12 on mobile, 24 from md up). */
  cols: number | null;
  setCols: (n: number | null) => void;
  /** Index into GAPS. */
  gap: number;
  setGap: (i: number) => void;
  aspect: Aspect;
  setAspect: (a: Aspect) => void;
}>({
  cols: null,
  setCols: () => {},
  gap: DEFAULT_GAP,
  setGap: () => {},
  aspect: DEFAULT_ASPECT,
  setAspect: () => {},
});

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function ZoomProvider({ children }: { children: React.ReactNode }) {
  const [cols, setColsState] = useState<number | null>(null);
  const [gap, setGapState] = useState(DEFAULT_GAP);
  const [aspect, setAspectState] = useState<Aspect>(DEFAULT_ASPECT);

  // Restore the last settings after hydration.
  useEffect(() => {
    const c = Number(localStorage.getItem(COLS_KEY));
    if (c >= MIN_COLS && c <= MAX_COLS) setColsState(c);
    const g = localStorage.getItem(GAP_KEY);
    if (g !== null && Number(g) >= 0 && Number(g) < GAPS.length) setGapState(Number(g));
    const a = localStorage.getItem(ASPECT_KEY);
    if (a && a in ASPECTS) setAspectState(a as Aspect);
  }, []);

  /** null goes back to the responsive default. */
  function setCols(n: number | null) {
    if (n === null) {
      setColsState(null);
      localStorage.removeItem(COLS_KEY);
      return;
    }
    const v = clamp(n, MIN_COLS, MAX_COLS);
    setColsState(v);
    localStorage.setItem(COLS_KEY, String(v));
  }

  function setGap(i: number) {
    const v = clamp(i, 0, GAPS.length - 1);
    setGapState(v);
    localStorage.setItem(GAP_KEY, String(v));
  }

  function setAspect(a: Aspect) {
    setAspectState(a);
    localStorage.setItem(ASPECT_KEY, a);
  }

  return (
    <ZoomContext value={{ cols, setCols, gap, setGap, aspect, setAspect }}>{children}</ZoomContext>
  );
}

export function useZoom() {
  return useContext(ZoomContext);
}

/** Current column count, resolving the responsive default from the screen width. */
function effectiveCols(cols: number | null) {
  if (cols) return cols;
  return window.matchMedia("(min-width: 768px)").matches ? 24 : 12;
}

/** "label: − +" control. */
function Stepper({
  label,
  onMinus,
  onPlus,
  minusDisabled,
  plusDisabled,
  minusLabel,
  plusLabel,
  className,
}: {
  className?: string;
  label: string;
  onMinus: () => void;
  onPlus: () => void;
  minusDisabled: boolean;
  plusDisabled: boolean;
  minusLabel: string;
  plusLabel: string;
}) {
  const btn = "px-1 disabled:opacity-30";
  return (
    <div className={cn("flex items-center gap-1 font-mono whitespace-nowrap", className)}>
      <span className="text-muted-foreground">{label}:</span>
      <button type="button" aria-label={minusLabel} className={btn} disabled={minusDisabled} onClick={onMinus}>
        −
      </button>
      <button type="button" aria-label={plusLabel} className={btn} disabled={plusDisabled} onClick={onPlus}>
        +
      </button>
    </div>
  );
}

export function ZoomButtons({ className }: { className?: string }) {
  const { cols, setCols } = useZoom();
  return (
    <Stepper
      className={className}
      label="zoom"
      minusLabel="Zoom out"
      plusLabel="Zoom in"
      minusDisabled={cols === MAX_COLS}
      plusDisabled={cols === MIN_COLS}
      onMinus={() => setCols(effectiveCols(cols) + 1)}
      onPlus={() => setCols(effectiveCols(cols) - 1)}
    />
  );
}

export function GapButtons({ className }: { className?: string }) {
  const { gap, setGap } = useZoom();
  return (
    <Stepper
      className={className}
      label="gaps"
      minusLabel="Smaller gaps"
      plusLabel="Bigger gaps"
      minusDisabled={gap === 0}
      plusDisabled={gap === GAPS.length - 1}
      onMinus={() => setGap(gap - 1)}
      onPlus={() => setGap(gap + 1)}
    />
  );
}

/** Puts zoom, gaps and ratio back to their defaults. */
export function ResetSettings({ className }: { className?: string }) {
  const { cols, setCols, gap, setGap, aspect, setAspect } = useZoom();
  const isDefault = cols === null && gap === DEFAULT_GAP && aspect === DEFAULT_ASPECT;
  return (
    <button
      type="button"
      disabled={isDefault}
      onClick={() => {
        setCols(null);
        setGap(DEFAULT_GAP);
        setAspect(DEFAULT_ASPECT);
      }}
      className={cn(
        "font-mono underline-offset-2 hover:underline disabled:opacity-30 disabled:hover:no-underline",
        className,
      )}
    >
      reset
    </button>
  );
}

export function AspectButtons({ className }: { className?: string }) {
  const { aspect, setAspect } = useZoom();
  return (
    <div role="group" aria-label="Aspect ratio" className={cn("flex items-center gap-2 font-mono whitespace-nowrap", className)}>
      <span className="text-muted-foreground">ratio:</span>
      {(Object.keys(ASPECTS) as Aspect[]).map((key) => (
        <button
          key={key}
          type="button"
          aria-pressed={aspect === key}
          onClick={() => setAspect(key)}
          className={cn(
            "underline-offset-2",
            aspect === key ? "underline" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {ASPECTS[key]}
        </button>
      ))}
    </div>
  );
}

export function ZoomGrid({
  children,
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { cols, gap, aspect } = useZoom();
  return (
    <div
      className={cn(
        "grid",
        !cols && "grid-cols-12 md:grid-cols-24",
        aspect === "auto" && "items-start",
        className,
      )}
      style={{
        gap: GAPS[gap],
        ...(cols && { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }),
      }}
      {...props}
    >
      {children}
    </div>
  );
}
