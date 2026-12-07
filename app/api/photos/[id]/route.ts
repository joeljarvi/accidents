import { client } from "@/lib/sanity";

/** Deletes a photo document and its image file. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doc = await client.fetch<{ assetId?: string } | null>(
    `*[_type == "accident" && _id == $id][0]{ "assetId": image.asset._ref }`,
    { id },
  );
  if (!doc) return Response.json({ error: "not found" }, { status: 404 });

  await client.delete(id);
  // The document is gone either way; if the file is still referenced elsewhere, Sanity refuses and we leave it.
  if (doc.assetId) await client.delete(doc.assetId).catch(() => {});

  return Response.json({ ok: true });
}
