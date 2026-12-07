"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** Shows a label (or a "+" if there is none); tap it to reveal the date and time. */
export function PhotoMeta({
  title,
  date,
  className,
}: {
  title?: string;
  date: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setOpen((o) => !o)}
      aria-expanded={open}
      className={cn("flex min-w-0 flex-col items-center text-center font-mono", className)}
    >
      {title ? (
        <span className="truncate">{title}</span>
      ) : (
        !open && <span aria-label="Show date">+</span>
      )}
      {open && <span className="type-meta text-muted-foreground">{date}</span>}
    </button>
  );
}
