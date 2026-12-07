"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Deletes the photo after a confirm, then goes to `nextHref`. */
export function DeleteButton({ id, nextHref }: { id: string; nextHref: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!confirm("Delete this photo? This can't be undone.")) return;
    setBusy(true);
    const res = await fetch(`/api/photos/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) {
      setBusy(false);
      alert("Couldn't delete the photo.");
      return;
    }
    router.replace(nextHref);
    router.refresh();
  }

  return (
    <button type="button" onClick={remove} disabled={busy} className="text-red-600 disabled:opacity-50">
      {busy ? "Deleting…" : "Delete"}
    </button>
  );
}
