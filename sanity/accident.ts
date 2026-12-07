// Add this to your Sanity Studio's schemaTypes.
import { defineField, defineType } from "sanity";

export const accident = defineType({
  name: "accident",
  title: "Accident",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string" }),
    defineField({ name: "image", type: "image", options: { hotspot: true } }),
    defineField({ name: "takenAt", title: "Taken at", type: "datetime" }),
    defineField({ name: "note", type: "string" }),
  ],
  orderings: [
    { title: "Newest", name: "takenAtDesc", by: [{ field: "takenAt", direction: "desc" }] },
  ],
  preview: {
    select: { media: "image", title: "title", subtitle: "takenAt" },
  },
});
