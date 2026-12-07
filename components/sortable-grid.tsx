"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { PhotoTile, type TileData } from "@/components/photo-tile";
import { ZoomGrid } from "@/components/zoom";

/**
 * The gallery grid. Dragging reorders locally; "undo" steps back, "save" stores the order
 * (and switches to the Custom sort if another sort was showing).
 */
export function SortableGrid({ photos, custom }: { photos: TileData[]; custom: boolean }) {
  const router = useRouter();
  const [items, setItems] = useState(photos);
  /** Earlier orders, newest last. Non-empty = unsaved changes. */
  const [history, setHistory] = useState<TileData[][]>([]);
  const [saving, setSaving] = useState(false);
  const dragging = useRef(false);
  const dirty = history.length > 0;

  // New data from the server (upload, delete, sort change).
  useEffect(() => {
    setItems((current) => {
      if (!dirty) return photos;
      // Keep the unsaved order: add new photos at the front, drop deleted ones.
      const byId = new Map(photos.map((p) => [p.id, p]));
      const known = new Set(current.map((p) => p.id));
      const added = photos.filter((p) => !known.has(p.id));
      const kept = current.filter((p) => byId.has(p.id)).map((p) => byId.get(p.id)!);
      return [...added, ...kept];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos]);

  function undo() {
    if (!history.length) return;
    setItems(history.at(-1)!);
    setHistory(history.slice(0, -1));
  }

  async function save() {
    setSaving(true);
    const res = await fetch("/api/order", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ids: items.map((p) => p.id) }),
    }).catch(() => null);
    setSaving(false);

    if (!res?.ok) {
      alert("Couldn't save the order.");
      return;
    }
    setHistory([]);
    if (custom) router.refresh();
    else router.replace("/", { scroll: false });
  }

  // Cmd/Ctrl+Z undoes; warn before leaving the page with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      }
    };
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    document.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onUnload);
    };
  });

  const sensors = useSensors(
    // Mouse: start after moving 6px, so a plain click still opens the photo.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Touch: press and hold, so swiping still scrolls the page.
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragEnd({ active, over }: DragEndEvent) {
    // Let the click that ends a drag pass before links work again.
    setTimeout(() => (dragging.current = false), 0);
    if (!over || active.id === over.id) return;

    const from = items.findIndex((p) => p.id === active.id);
    const to = items.findIndex((p) => p.id === over.id);
    setHistory([...history, items]);
    setItems(arrayMove(items, from, to));
  }

  return (
    <>
      <DndContext
        id="gallery"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={() => (dragging.current = true)}
        onDragEnd={onDragEnd}
        onDragCancel={() => setTimeout(() => (dragging.current = false), 0)}
      >
        <SortableContext items={items.map((p) => p.id)} strategy={rectSortingStrategy}>
          {/* Fills the space below the header and centres the grid vertically. */}
          <div className="flex flex-1 flex-col justify-center">
            <ZoomGrid
              className="w-full px-1 py-4 sm:px-4"
              onClickCapture={(e) => {
                if (dragging.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              {items.map((p) => (
                <PhotoTile key={p.id} {...p} />
              ))}
            </ZoomGrid>
          </div>
        </SortableContext>
      </DndContext>

      {dirty && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-4 bg-foreground px-4 py-2 font-mono whitespace-nowrap text-background shadow-lg"
        >
          <span className="opacity-60">unsaved order</span>
          <button type="button" onClick={undo} disabled={saving} className="underline-offset-2 hover:underline disabled:opacity-50">
            undo
          </button>
          <button type="button" onClick={save} disabled={saving} className="underline-offset-2 hover:underline disabled:opacity-50">
            {saving ? "saving…" : "save"}
          </button>
        </div>
      )}
    </>
  );
}
