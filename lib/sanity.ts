import { createClient } from "@sanity/client";
import { DEFAULT_SORT, ORDER_DOC_ID, SORTS, type Sort } from "./sort";

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: "2025-01-01",
  useCdn: false,
  token: process.env.SANITY_API_TOKEN,
});

export type Photo = {
  _id: string;
  title?: string;
  takenAt: string;
  url: string;
  w: number;
  h: number;
  color?: string;
};

const fields = `
  _id,
  title,
  takenAt,
  "url": image.asset->url,
  "w": image.asset->metadata.dimensions.width,
  "h": image.asset->metadata.dimensions.height,
  "color": image.asset->metadata.palette.dominant.background
`;

export { DEFAULT_SORT, ORDER_DOC_ID, SORTS, parseSort, sortQuery, type Sort } from "./sort";

export async function getPhotos(sort: Sort = DEFAULT_SORT) {
  const photos = await client.fetch<Photo[]>(
    `*[_type == "accident" && defined(image.asset)] | order(${SORTS[sort].order}) { ${fields} }`,
  );
  if (sort !== "custom") return photos;

  // Photos not in the saved order yet (new uploads) go first, newest first.
  const ids = (await client.fetch<string[] | null>(`*[_id == $id][0].ids`, { id: ORDER_DOC_ID })) ?? [];
  const rank = new Map(ids.map((id, i) => [id, i]));
  const unranked = photos.filter((p) => !rank.has(p._id));
  const ranked = photos.filter((p) => rank.has(p._id)).sort((a, b) => rank.get(a._id)! - rank.get(b._id)!);
  return [...unranked, ...ranked];
}

/** Sanity image CDN params: resize + modern format. */
export function img(url: string, width: number) {
  return `${url}?w=${width}&auto=format&q=80`;
}


export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Stockholm",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** Fallback name when none is given: "2026-12-07 14.32.05" (Stockholm time). */
export function defaultName(iso: string) {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Stockholm",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((x) => x.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}.${get("minute")}.${get("second")}`;
}
