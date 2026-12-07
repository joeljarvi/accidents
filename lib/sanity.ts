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
  takenAt: string;
  url: string;
  w: number;
  h: number;
  color?: string;
};

const fields = `
  _id,
  takenAt,
  "url": image.asset->url,
  "w": image.asset->metadata.dimensions.width,
  "h": image.asset->metadata.dimensions.height,
  "color": image.asset->metadata.palette.dominant.background
`;

export function getPhotos() {
  return client.fetch<Photo[]>(
    `*[_type == "accident" && defined(image.asset)] | order(takenAt desc) { ${fields} }`,
  );
}

/** Sanity image CDN params: resize + modern format. */
export function img(url: string, width: number) {
  return `${url}?w=${width}&auto=format&q=80`;
}

/** Group photos into "bursts": shots less than 10 minutes apart. */
export function toBursts(photos: Photo[], gapMinutes = 10) {
  const bursts: Photo[][] = [];
  for (const p of photos) {
    const last = bursts.at(-1);
    const prev = last?.at(-1);
    const gap = prev ? Math.abs(+new Date(prev.takenAt) - +new Date(p.takenAt)) : Infinity;
    if (last && gap < gapMinutes * 60_000) last.push(p);
    else bursts.push([p]);
  }
  return bursts;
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
