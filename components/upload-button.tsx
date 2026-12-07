"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const MAX_EDGE = 2560;

/** Downscale on the phone before upload: keeps requests under Vercel's 4.5 MB limit and fixes rotation. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode failed"))), "image/jpeg", 0.85),
  );
}

export function UploadButton() {
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [pending, setPending] = useState<File[] | null>(null);
  const [name, setName] = useState("");
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [failed, setFailed] = useState(0);

  async function upload(list: File[], baseName: string) {
    let errors = 0;
    setFailed(0);
    setProgress({ done: 0, total: list.length });

    for (const [i, file] of list.entries()) {
      try {
        const fd = new FormData();
        fd.append("file", await shrink(file), file.name.replace(/\.\w+$/, ".jpg"));
        // On phones, lastModified is usually the moment the photo was taken.
        fd.append("takenAt", new Date(file.lastModified || Date.now()).toISOString());
        // Empty name → the server names it after the date.
        if (baseName) fd.append("title", list.length > 1 ? `${baseName} ${i + 1}` : baseName);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        if (!res.ok) errors++;
      } catch {
        errors++;
      }
      setProgress({ done: i + 1, total: list.length });
      if ((i + 1) % 5 === 0) router.refresh();
    }

    setFailed(errors);
    setProgress(null);
    router.refresh();
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pending) return;
    const list = pending;
    setPending(null);
    upload(list, name.trim());
  }

  return (
    <div className="flex items-center gap-3">
      {failed > 0 && <span className="text-red-600">{failed} failed</span>}
      <button
        type="button"
        disabled={!!progress}
        onClick={() => input.current?.click()}
        className="font-mono underline-offset-2 hover:underline disabled:opacity-50"
      >
        {progress ? `uploading ${progress.done} / ${progress.total}` : "upload"}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files?.length) {
            setPending(Array.from(e.target.files));
            setName("");
          }
          e.target.value = "";
        }}
      />

      {pending && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-foreground/20 p-3 pt-[20vh]"
          onClick={() => setPending(null)}
        >
          <form
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-sm flex-col gap-3 rounded-md bg-background p-4 shadow-lg"
          >
            <label className="flex flex-col gap-1.5">
              <span className="type-title">
                Name {pending.length > 1 ? `${pending.length} photos` : "photo"}
              </span>
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Optional, uses the date if empty"
                className="h-9 rounded-md border border-border bg-background px-3 text-[16px] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 sm:text-[13px]"
              />
              {pending.length > 1 && name.trim() && (
                <span className="type-small text-muted-foreground">
                  Saved as “{name.trim()} 1”, “{name.trim()} 2”, …
                </span>
              )}
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setPending(null)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Upload
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
