import type { MetadataRoute } from "next";
import { CATEGORIES, SITE_URL, getAllProducts } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const products = await getAllProducts().catch(() => []);
  return [
    { url: `${SITE_URL}/`, lastModified: now },
    { url: `${SITE_URL}/allProducts`, lastModified: now },
    ...CATEGORIES.map((c) => ({
      url: `${SITE_URL}/category/${c.slug}`,
      lastModified: now,
    })),
    ...products.map((p) => ({
      url: `${SITE_URL}/allProducts/${p.id}`,
      lastModified: now,
    })),
  ];
}
