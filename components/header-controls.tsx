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
const row =
  "grid min-h-0 grid-cols-6 content-start items-start gap-x-2 overflow-y-auto px-3 py-3";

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
        // 5 equal rows: upload + close, settings, sort, theme, wordmark. Rows 1–4 are 6-column grids.
        // Always black/white: the dark theme is applied to this subtree, with grey text turned white too.
        style={{ "--color-muted-foreground": "#ffffff" } as React.CSSProperties}
        className="dark fixed inset-0 z-40 grid h-dvh w-full grid-rows-5 overflow-y-auto bg-black font-mono font-medium text-white md:hidden"
      >
        <div className={row}>
          <UploadButton />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="col-start-5 justify-self-start"
          >
            close
          </button>
        </div>
        {/* Fill the row's height: label and reset at the top, options along the bottom. */}
        <section className={cn(row, "grid-rows-[auto_1fr] content-stretch")}>
          <h2 className="self-start font-bold italic text-muted-foreground">
            settings
          </h2>
          <ResetSettings className="col-start-3 self-start justify-self-start" />
          <ZoomButtons className="col-span-2 col-start-1 self-end" />
          <GapButtons className="col-span-2 self-end" />
          <AspectButtons className="col-span-2 self-end" />
        </section>
        {/* Like settings: label at the top, options along the bottom, each option 2 columns wide. */}
        <section className={cn(row, "grid-rows-[auto_1fr] content-stretch")}>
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
        <div className="flex min-h-0 items-end px-3 py-3">
          <p className="font-sans text-6xl leading-none tracking-tight">
            accidents
          </p>
        </div>
      </div>
    </>
  );
}
