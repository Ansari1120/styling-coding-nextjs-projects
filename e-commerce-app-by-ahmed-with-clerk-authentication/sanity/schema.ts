import { type SchemaTypeDefinition } from "sanity";
import { SchemaProduct } from "./product";
import { category } from "./category";
import { order } from "./order";
import { subscriber } from "./subscriber";
import { newsletterState } from "./newsletterState";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [SchemaProduct, category, order, subscriber, newsletterState],
};
