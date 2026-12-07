// Sort options, kept apart from lib/sanity.ts so client components can import them.

export const SORTS = {
  /** Your own drag-and-drop order (the default). */
  custom: { label: "custom", order: "takenAt desc" },
  newest: { label: "newest", order: "takenAt desc" },
  oldest: { label: "oldest", order: "takenAt asc" },
  name: { label: "name", order: "lower(coalesce(title, \"\")) asc, takenAt desc" },
} as const;

export type Sort = keyof typeof SORTS;

export const DEFAULT_SORT: Sort = "custom";

/** The single document that stores the drag-and-drop order. */
export const ORDER_DOC_ID = "galleryOrder";

/** Reads ?sort=…, falling back to the default. */
export function parseSort(value: unknown): Sort {
  return typeof value === "string" && value in SORTS ? (value as Sort) : DEFAULT_SORT;
}

/** Query string to carry the sort along in links ("" for the default). */
export function sortQuery(sort: Sort) {
  return sort === DEFAULT_SORT ? "" : `?sort=${sort}`;
}
