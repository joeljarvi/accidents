import { createClient } from "@sanity/client";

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

export const SORTS = {
  newest: { label: "Newest", order: "takenAt desc" },
  oldest: { label: "Oldest", order: "takenAt asc" },
  name: { label: "Name", order: "lower(coalesce(title, \"\")) asc, takenAt desc" },
} as const;

export type Sort = keyof typeof SORTS;

/** Reads ?sort=…, falling back to newest. */
export function parseSort(value: unknown): Sort {
  return typeof value === "string" && value in SORTS ? (value as Sort) : "newest";
}

/** Query string to carry the sort along in links ("" for the default). */
export function sortQuery(sort: Sort) {
  return sort === "newest" ? "" : `?sort=${sort}`;
}

export function getPhotos(sort: Sort = "newest") {
  return client.fetch<Photo[]>(
    `*[_type == "accident" && defined(image.asset)] | order(${SORTS[sort].order}) { ${fields} }`,
  );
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
