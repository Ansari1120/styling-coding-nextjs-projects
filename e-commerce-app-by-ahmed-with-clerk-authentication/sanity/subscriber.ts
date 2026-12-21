import { defineField, defineType } from "sanity";

export const subscriber = defineType({
  name: "subscriber",
  type: "document",
  title: "Newsletter subscriber",
  fields: [
    defineField({ name: "email", type: "string", title: "Email", readOnly: true }),
    defineField({ name: "subscribedAt", type: "datetime", title: "Subscribed at", readOnly: true }),
    defineField({ name: "source", type: "string", title: "Source" }),
    defineField({
      name: "status",
      type: "string",
      title: "Status",
      options: { list: ["subscribed", "unsubscribed"] },
      initialValue: "subscribed",
    }),
    defineField({ name: "welcomeEmailedAt", type: "datetime", title: "Welcome email sent at", readOnly: true }),
    defineField({ name: "unsubscribeToken", type: "string", title: "Unsubscribe token", readOnly: true, hidden: true }),
  ],
  preview: { select: { title: "email", subtitle: "status" } },
});
