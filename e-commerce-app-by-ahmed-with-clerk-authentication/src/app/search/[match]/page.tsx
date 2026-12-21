import type { Metadata } from "next";
import ProductGrid from "@/components/sections/ProductGrid";
import PageHeader from "@/components/sections/PageHeader";
import SortSelect from "@/components/sections/SortSelect";
import { getAllProducts } from "@/lib/seo";
import { parseSort, sortProducts } from "@/lib/sort";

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

export default async function Search({
  params,
  searchParams,
}: {
  params: { match: string };
  searchParams: { sort?: string };
}) {
  const term = decode(params.match).trim();
  const q = term.toLowerCase();
  const all = await getAllProducts();
  const sort = parseSort(searchParams.sort);
  const found = q
    ? all.filter(
        (p) =>
          p.image &&
          (p.name?.toLowerCase().includes(q) || p.type?.toLowerCase().includes(q))
      )
    : [];
  const products = sortProducts(found, sort);
  return (
    <>
      <PageHeader
        title={`Results for “${term}”`}
        subtitle={`${products.length} item${products.length === 1 ? "" : "s"} found`}
        actions={products.length > 1 ? <SortSelect value={sort} /> : undefined}
      />
      <ProductGrid products={products} emptyText={`Nothing matched “${term}”. Try a different word.`} />
    </>
  );
}
