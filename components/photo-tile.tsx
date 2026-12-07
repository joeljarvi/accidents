"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useZoom } from "@/components/zoom";

/** Grid tile: links to the photo; the "+" (top right, on hover) reveals its date. */
export function PhotoTile({
  href,
  src,
  srcSet,
  color,
  w,
  h,
  date,
}: {
  href: string;
  src: string;
  srcSet: string;
  color?: string;
  w: number;
  h: number;
  date: string;
}) {
  const [open, setOpen] = useState(false);
  const { cols } = useZoom();
  // Tell the browser how wide the tile is so it picks a sharp enough file.
  const sizes = cols ? `${Math.ceil(100 / cols)}vw` : "(min-width: 768px) 9vw, 25vw";
  return (
    <div className="group relative aspect-square overflow-hidden" style={{ background: color }}>
      <Link href={href} className="block h-full w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt=""
          loading="lazy"
          width={w}
          height={h}
          className="block h-full w-full object-cover"
        />
      </Link>
      {open && (
        <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-background/90 px-1.5 py-1 type-meta">
          {date}
        </span>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Hide date" : "Show date"}
        className={cn(
          "absolute top-0 right-0 px-1.5 py-0.5 text-white leading-none drop-shadow-[0_0_2px_rgba(0,0,0,0.6)] transition-opacity",
          // Hover-only on devices with a mouse; touch screens can't hover, so it stays visible there.
          open
            ? "opacity-100"
            : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100",
        )}
      >
        {open ? "–" : "+"}
      </button>
    </div>
  );
}
