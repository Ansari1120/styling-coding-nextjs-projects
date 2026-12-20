import { client } from "./sanityClient";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://e-commerce-app-by-ahmed.vercel.app"
).replace(/\/$/, "");

export const SITE_NAME = "Dine Market";
export const SITE_DESCRIPTION =
  "Dine Market is a small label of thoughtfully made everyday essentials for men, women and kids. Shop jackets, tees, hoodies and more.";

export const CATEGORIES = [
  { slug: "male", label: "Male" },
  { slug: "female", label: "Female" },
  { slug: "kids", label: "Kids" },
] as const;

export type ProductLite = {
  id: string;
  name: string;
  price: number;
  salePrice?: number | null;
  image: string | null;
  type?: string;
  description?: string | null;
  category?: { name: string } | null;
};

const FIELDS = `name,
  'image': image.asset->url,
  price,
  salePrice,
  description,
  category -> { name },
  id,
  type`;

async function safe<T>(query: string, params: Record<string, any>, fallback: T): Promise<T> {
  try {
    const res = await client.fetch(query, params);
    return (res ?? fallback) as T;
  } catch (e) {
    console.error("[seo] sanity fetch failed", (e as Error)?.message);
    return fallback;
  }
}

export const getAllProducts = () =>
  safe<ProductLite[]>(`*[_type == 'product' && defined(id)]{${FIELDS}}`, {}, []);

export const getProductById = async (id: string) => {
  const list = await safe<ProductLite[]>(
    `*[_type == 'product' && id == $id][0...1]{${FIELDS}}`,
    { id },
    []
  );
  return list[0] ?? null;
};

export const getProductsByCategory = (slug: string) =>
  safe<ProductLite[]>(
    `*[_type == 'product' && category->name == $slug]{${FIELDS}}`,
    { slug },
    []
  );

export const isCategory = (slug: string) =>
  CATEGORIES.some((c) => c.slug === slug);

export const hasSale = (p: { price: number; salePrice?: number | null }) =>
  typeof p.salePrice === "number" && p.salePrice > 0 && p.salePrice < p.price;

export type NavRow = {
  id?: string;
  name?: string;
  type?: string;
  price?: number;
  salePrice?: number;
  cat?: string;
};

/** Small, server-fetched dataset for the header (dropdowns, sale tab, search suggestions). */
export const getNavData = () =>
  safe<NavRow[]>(
    `*[_type == 'product' && defined(id)]{id, name, type, price, salePrice, 'cat': category->name}`,
    {},
    []
  );
