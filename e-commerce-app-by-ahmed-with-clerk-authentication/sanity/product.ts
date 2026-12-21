import { defineField, defineType } from "sanity";

export const SchemaProduct = defineType({
  name: "product",
  type: "document",
  title: "Product",
  fields: [
    defineField({ name: "id", title: "Id", type: "string" }),
    defineField({ name: "name", title: "Name", type: "string" }),
    defineField({ name: "price", title: "Price", type: "number" }),
    defineField({
      name: "salePrice",
      title: "Sale price (optional)",
      type: "number",
      description: "Optional discounted price. When set (and lower than Price) it is shown as the sale price and is what checkout charges.",
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: {
        // @ts-ignore legacy option kept for existing data
        object: true,
      },
    }),
    defineField({ name: "type", title: "Type", type: "string" }),
    defineField({
      name: "category",
      title: "Product Category",
      type: "reference",
      to: [{ type: "category" }],
    }),
    defineField({ name: "description", title: "Description", type: "text", rows: 4 }),
    defineField({
      name: "stock",
      title: "Stock (units)",
      type: "number",
      validation: (r) => r.min(0).integer(),
    }),
    defineField({
      name: "lowStockThreshold",
      title: "Low stock threshold",
      type: "number",
      initialValue: 5,
      validation: (r) => r.min(0).integer(),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "type", price: "price", stock: "stock", media: "image" },
    prepare({ title, subtitle, price, stock, media }: any) {
      return {
        title: title || "Untitled product",
        subtitle: `${subtitle || ""} · $${price ?? "?"} · stock: ${stock ?? "n/a"}`,
        media,
      };
    },
  },
});
