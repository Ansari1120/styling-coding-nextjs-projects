import { defineField, defineType } from "sanity";

export const STATUSES = [
  { title: "Pending", value: "pending" },
  { title: "Paid", value: "paid" },
  { title: "Processing", value: "processing" },
  { title: "Shipped", value: "shipped" },
  { title: "Delivered", value: "delivered" },
  { title: "Refunded", value: "refunded" },
  { title: "Cancelled", value: "cancelled" },
];

export const order = defineType({
  name: "order",
  type: "document",
  title: "Order",
  fields: [
    defineField({ name: "orderNumber", title: "Order number", type: "string" }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: STATUSES, layout: "dropdown" },
      initialValue: "paid",
    }),
    defineField({ name: "createdAt", title: "Created at", type: "datetime" }),
    defineField({ name: "stripeSessionId", title: "Stripe session ID", type: "string", readOnly: true }),
    defineField({ name: "paymentIntentId", title: "Payment intent ID", type: "string" }),
    defineField({ name: "clerkUserId", title: "Clerk user ID", type: "string" }),
    defineField({ name: "isGuest", title: "Guest checkout", type: "boolean", initialValue: false }),
    defineField({
      name: "customer",
      title: "Customer",
      type: "object",
      fields: [
        defineField({ name: "name", type: "string", title: "Name" }),
        defineField({ name: "email", type: "string", title: "Email" }),
        defineField({ name: "phone", type: "string", title: "Phone" }),
      ],
    }),
    defineField({
      name: "shippingAddress",
      title: "Shipping address",
      type: "object",
      fields: [
        defineField({ name: "line1", type: "string", title: "Line 1" }),
        defineField({ name: "line2", type: "string", title: "Line 2" }),
        defineField({ name: "city", type: "string", title: "City" }),
        defineField({ name: "state", type: "string", title: "State" }),
        defineField({ name: "postalCode", type: "string", title: "Postal code" }),
        defineField({ name: "country", type: "string", title: "Country" }),
      ],
    }),
    defineField({
      name: "items",
      title: "Items",
      type: "array",
      of: [
        {
          type: "object",
          name: "orderItem",
          fields: [
            defineField({ name: "productRef", title: "Product", type: "reference", to: [{ type: "product" }], weak: true }),
            defineField({ name: "name", type: "string", title: "Name" }),
            defineField({ name: "size", type: "string", title: "Size" }),
            defineField({ name: "quantity", type: "number", title: "Quantity" }),
            defineField({ name: "unitPrice", type: "number", title: "Unit price" }),
            defineField({ name: "lineTotal", type: "number", title: "Line total" }),
          ],
          preview: {
            select: { title: "name", qty: "quantity", total: "lineTotal" },
            prepare: ({ title, qty, total }: any) => ({ title, subtitle: `${qty} × — $${total}` }),
          },
        },
      ],
    }),
    defineField({ name: "subtotal", title: "Subtotal", type: "number" }),
    defineField({ name: "shipping", title: "Shipping", type: "number" }),
    defineField({ name: "total", title: "Total", type: "number" }),
    defineField({ name: "currency", title: "Currency", type: "string", initialValue: "usd" }),
    defineField({ name: "trackingNumber", title: "Tracking number", type: "string" }),
    defineField({ name: "notes", title: "Internal notes", type: "text", rows: 3 }),
  ],
  orderings: [
    { title: "Newest first", name: "createdDesc", by: [{ field: "createdAt", direction: "desc" }] },
    { title: "Total, high to low", name: "totalDesc", by: [{ field: "total", direction: "desc" }] },
  ],
  preview: {
    select: { num: "orderNumber", name: "customer.name", total: "total", status: "status", cur: "currency" },
    prepare({ num, name, total, status, cur }: any) {
      return {
        title: `${num || "Order"} — ${name || "Guest"}`,
        subtitle: `${String(status || "").toUpperCase()} · ${(cur || "usd").toUpperCase()} ${total ?? 0}`,
      };
    },
  },
});
