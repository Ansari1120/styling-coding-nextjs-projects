import { defineField, defineType } from "sanity";

/** Single document remembering when the last weekly digest went out. */
export const newsletterState = defineType({
  name: "newsletterState",
  type: "document",
  title: "Newsletter state",
  fields: [defineField({ name: "lastDigestAt", type: "datetime", title: "Last weekly digest sent", readOnly: true })],
});
