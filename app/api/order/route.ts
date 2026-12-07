import { client, ORDER_DOC_ID } from "@/lib/sanity";

/** Saves the drag-and-drop order: body is { ids: string[] }. */
export async function PUT(req: Request) {
  const body = await req.json().catch(() => null);
  const ids = body?.ids;
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
    return Response.json({ error: "ids must be a list of strings" }, { status: 400 });
  }

  await client.createOrReplace({ _id: ORDER_DOC_ID, _type: "galleryOrder", ids });
  return Response.json({ ok: true });
}
