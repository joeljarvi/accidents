import { client } from "@/lib/sanity";

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "no file" }, { status: 400 });
  }

  const raw = String(form.get("takenAt") ?? "");
  const takenAt = isNaN(Date.parse(raw)) ? new Date().toISOString() : raw;

  const asset = await client.assets.upload("image", Buffer.from(await file.arrayBuffer()), {
    filename: file.name,
    contentType: file.type || "image/jpeg",
  });

  const doc = await client.create({
    _type: "accident",
    takenAt,
    image: { _type: "image", asset: { _type: "reference", _ref: asset._id } },
  });

  return Response.json({ id: doc._id });
}
