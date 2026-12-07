"use client";

import Link from "next/link";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";
import { useZoom } from "@/components/zoom";

export type TileData = {
  id: string;
  href: string;
  src: string;
  srcSet: string;
  color?: string;
  w: number;
  h: number;
};

/** Draggable grid tile: links to the photo; fades to 50% on hover. */
export function PhotoTile({ id, href, src, srcSet, color, w, h }: TileData) {
  const { cols, aspect } = useZoom();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  // Tell the browser how wide the tile is so it picks a sharp enough file.
  const sizes = cols ? `${Math.ceil(100 / cols)}vw` : "(min-width: 768px) 5vw, 25vw";

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={cn(
        "relative touch-manipulation overflow-hidden transition-opacity hover:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        aspect === "square" && "aspect-square",
        aspect === "portrait" && "aspect-[3/4]",
        isDragging && "z-10 cursor-grabbing opacity-80 shadow-lg",
      )}
      style={{
        background: color,
        aspectRatio: aspect === "auto" ? `${w} / ${h}` : undefined,
        transform: CSS.Translate.toString(transform),
        transition,
      }}
    >
      <Link href={href} draggable={false} className="block h-full w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt=""
          loading="lazy"
          draggable={false}
          width={w}
          height={h}
          className="block h-full w-full object-cover select-none"
        />
      </Link>
    </div>
  );
}
