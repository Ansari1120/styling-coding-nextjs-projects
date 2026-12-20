import { defineField, defineType } from "sanity";

export const category = defineType({
  name: "category",
  type: "document",
  title: "Category",
  fields: [
    defineField({ name: "name", title: "Category Name", type: "string" }),
    defineField({ name: "title", title: "Display title", type: "string" }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
    }),
  ],
  preview: { select: { title: "name" } },
});
