import { type SchemaTypeDefinition } from "sanity";
import { SchemaProduct } from "./product";
import { category } from "./category";
import { order } from "./order";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [SchemaProduct, category, order],
};
