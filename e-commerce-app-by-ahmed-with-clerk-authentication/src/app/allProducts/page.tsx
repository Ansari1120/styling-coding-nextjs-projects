import type { Metadata } from "next";
import ProductGrid from "@/components/sections/ProductGrid";
import PageHeader from "@/components/sections/PageHeader";
import { getAllProducts, hasSale } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { type?: string; sale?: string };
}): Promise<Metadata> {
  const filtered = Boolean(searchParams.type || searchParams.sale);
  return {
    title: searchParams.sale ? "Sale" : "All Products",
    description:
      "Browse the full Dine Market collection of everyday essentials for men, women and kids.",
    alternates: { canonical: "/allProducts" },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function AllProducts({
  searchParams,
}: {
  searchParams: { type?: string; sale?: string };
}) {
  const all = (await getAllProducts()).filter((p) => p.image);
  const types = Array.from(
    new Set(all.map((p) => p.type?.toLowerCase()).filter(Boolean) as string[])
  ).sort();
  const type = searchParams.type?.toLowerCase();
  const sale = Boolean(searchParams.sale);
  let products = all;
  if (type) products = products.filter((p) => p.type?.toLowerCase() === type);
  if (sale) products = products.filter(hasSale);

  return (
    <>
      <PageHeader
        title={sale ? "Sale" : type ? `All ${type}` : "All Products"}
        subtitle={`${products.length} item${products.length === 1 ? "" : "s"}`}
        chips={[
          { label: "All", href: "/allProducts", active: !type && !sale },
          ...types.map((t) => ({
            label: t,
            href: `/allProducts?type=${encodeURIComponent(t)}`,
            active: type === t,
          })),
        ]}
      />
      <ProductGrid
        products={products}
        emptyText={sale ? "No sale items right now — check back soon." : "No products found."}
      />
    </>
  );
}
