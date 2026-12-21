import type { ProductLite } from "./seo";
import { effectivePrice } from "./shop";

export const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
] as const;

export type SortKey = (typeof SORTS)[number]["value"];

export const parseSort = (v?: string): SortKey =>
  SORTS.some((s) => s.value === v) ? (v as SortKey) : "featured";

export function sortProducts(list: ProductLite[], sort: SortKey): ProductLite[] {
  const out = [...list];
  switch (sort) {
    case "newest":
      return out.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
    case "price-asc":
      return out.sort((a, b) => effectivePrice(a) - effectivePrice(b));
    case "price-desc":
      return out.sort((a, b) => effectivePrice(b) - effectivePrice(a));
    case "name":
      return out.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
    default:
      return out;
  }
}
