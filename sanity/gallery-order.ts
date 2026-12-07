// Optional: add this to your Studio's schemaTypes too. It holds the gallery's drag-and-drop order.
import { defineField, defineType } from "sanity";

export const galleryOrder = defineType({
  name: "galleryOrder",
  title: "Gallery order",
  type: "document",
  fields: [defineField({ name: "ids", title: "Photo IDs", type: "array", of: [{ type: "string" }] })],
});
