// Pure helpers shared by server and client components.
export const MAX_QTY = 10;

/** Codes stored in the cart table (unchanged) and the labels shoppers see. */
export const SIZES = [
  { value: "xs", label: "XS" },
  { value: "sm", label: "S" },
  { value: "md", label: "M" },
  { value: "lg", label: "L" },
  { value: "xl", label: "XL" },
] as const;

export const sizeLabel = (value?: string) =>
  SIZES.find((s) => s.value === (value ?? "").toLowerCase())?.label ?? (value ?? "").toUpperCase();

export const effectivePrice = (p: { price: number; salePrice?: number | null }) =>
  typeof p.salePrice === "number" && p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price;

export const money = (n: number) => `$${(Math.round(n * 100) / 100).toFixed(2)}`;
