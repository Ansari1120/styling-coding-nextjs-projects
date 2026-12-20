import type { Metadata } from "next";
import ProductGrid from "@/components/sections/ProductGrid";
import PageHeader from "@/components/sections/PageHeader";
import { getAllProducts } from "@/lib/seo";

const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

export function generateMetadata({ params }: { params: { match: string } }): Metadata {
  return {
    title: `Search: ${decode(params.match)}`,
    robots: { index: false, follow: true },
  };
}

export default async function Search({ params }: { params: { match: string } }) {
  const term = decode(params.match).trim();
  const q = term.toLowerCase();
  const all = await getAllProducts();
  const products = q
    ? all.filter(
        (p) =>
          p.image &&
          (p.name?.toLowerCase().includes(q) || p.type?.toLowerCase().includes(q))
      )
    : [];
  return (
    <>
      <PageHeader
        title={`Results for “${term}”`}
        subtitle={`${products.length} item${products.length === 1 ? "" : "s"} found`}
      />
      <ProductGrid products={products} emptyText={`Nothing matched “${term}”. Try a different word.`} />
    </>
  );
}
