"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SortOptions } from "@/components/sort-options";
import { ThemeToggle } from "@/components/theme-toggle";
import { UploadButton } from "@/components/upload-button";
import {
  AspectButtons,
  GapButtons,
  ResetSettings,
  ZoomButtons,
} from "@/components/zoom";
import { DEFAULT_SORT, type Sort } from "@/lib/sort";
import { cn } from "@/lib/utils";

/** One row of the mobile menu: a 6-column grid, used in 2-column blocks (1–2, 3–4, 5–6). */
const row = "grid shrink-0 grid-cols-6 items-start gap-x-2 gap-y-1.5 px-3 py-3";

function Settings({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <ZoomButtons />
      <GapButtons />
      <AspectButtons />
      <ResetSettings className="self-start" />
    </div>
  );
}

/** Text button that opens a panel below it; closes on outside click or Escape. */
function Menu({
  label,
  open,
  onToggle,
  onClose,
  children,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, onClose]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={cn("underline-offset-2", open && "underline")}
      >
        {label}
      </button>
      {open && (
        <div className="absolute top-full right-0 z-20 mt-3 min-w-max border border-border bg-background p-3 shadow-lg">
          {children}
        </div>
      )}
    </div>
  );
}

export function HeaderControls({ sort }: { sort: Sort }) {
  const [menu, setMenu] = useState<"sort" | "settings" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const close = () => setMenu(null);

  // Escape closes everything.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Don't scroll the gallery behind the mobile menu.
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Desktop */}
      <div className="hidden items-center gap-4 font-mono md:flex">
        <Menu
          label="filter&sort"
          open={menu === "sort"}
          onToggle={() => setMenu(menu === "sort" ? null : "sort")}
          onClose={close}
        >
          <SortOptions
            current={sort}
            onSelect={close}
            className="flex-col gap-1.5"
          />
        </Menu>
        <Menu
          label="settings"
          open={menu === "settings"}
          onToggle={() => setMenu(menu === "settings" ? null : "settings")}
          onClose={close}
        >
          <Settings />
        </Menu>
        <ThemeToggle />
        <UploadButton />
      </div>

      {/* Mobile */}
      <button
        type="button"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen(true)}
        className="font-mono md:hidden"
      >
        menu
      </button>

      {/* Kept mounted (just hidden) so an upload started here keeps running after closing. */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!mobileOpen}
        // A plain column: the big wordmark at the top; upload + close, settings, sort and theme at the bottom. Rows are 6-column grids.
        // Always black/white: the dark theme is applied to this subtree, with grey text turned white too.
        style={{ "--color-muted-foreground": "#ffffff" } as React.CSSProperties}
        className="dark fixed inset-0 z-40 flex h-dvh w-full flex-col overflow-y-auto bg-black font-mono font-medium text-white md:hidden"
      >
        {/* Wordmark across the full width (~18vw fits "accidents" edge to edge). */}
        <p className="shrink-0 px-3 pt-2 font-sans text-7xl font-medium leading-[0.9] tracking-normal text-yellow-300 blur-[3px]">
          accidents
        </p>
        {/* mt-auto pushes this row and everything after it to the bottom of the screen. */}
        <div className={cn(row, "mt-auto")}>
          <UploadButton />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="col-start-5 justify-self-start"
          >
            close
          </button>
        </div>
        {/* Label and reset on the first line, options below. */}
        <section className={row}>
          <h2 className="self-start font-bold italic text-muted-foreground">
            settings
          </h2>
          <ResetSettings className="col-start-3 self-start justify-self-start" />
          <ZoomButtons className="col-span-2 col-start-1 self-end" />
          <GapButtons className="col-span-2 self-end" />
          <AspectButtons className="col-span-2 self-end" />
        </section>
        {/* Like settings: label and reset, then the options, each 2 columns wide. */}
        <section className={row}>
          <h2 className="self-start font-bold italic text-muted-foreground">
            sort
          </h2>
          {/* Back to the default sort (custom). */}
          {sort === DEFAULT_SORT ? (
            <span
              aria-disabled="true"
              className="col-start-3 self-start opacity-30"
            >
              reset
            </span>
          ) : (
            <Link
              href="/"
              replace
              scroll={false}
              onClick={() => setMobileOpen(false)}
              className="col-start-3 self-start underline-offset-2 hover:underline"
            >
              reset
            </Link>
          )}
          <SortOptions
            current={sort}
            showLabel={false}
            onSelect={() => setMobileOpen(false)}
            className="col-span-6 col-start-1 grid grid-cols-3 gap-x-2 gap-y-1.5 self-end whitespace-nowrap"
          />
        </section>
        <div className={row}>
          <ThemeToggle className="col-start-1 justify-self-start font-medium" />
        </div>
      </div>
    </>
  );
}
