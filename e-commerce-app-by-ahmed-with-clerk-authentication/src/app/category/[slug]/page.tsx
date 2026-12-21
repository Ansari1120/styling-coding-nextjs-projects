import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductGrid from "@/components/sections/ProductGrid";
import PageHeader from "@/components/sections/PageHeader";
import SortSelect from "@/components/sections/SortSelect";
import { parseSort, sortProducts } from "@/lib/sort";
import { CATEGORIES, getProductsByCategory, isCategory } from "@/lib/seo";

export const revalidate = 60;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  if (!isCategory(params.slug)) return { title: "Not found" };
  const label = CATEGORIES.find((c) => c.slug === params.slug)!.label;
  const products = await getProductsByCategory(params.slug);
  const names = products.slice(0, 3).map((p) => p.name).join(", ");
  return {
    title: `${label} Clothing`,
    description: `Shop ${label.toLowerCase()} clothing at Threadvale${names ? `: ${names} and more` : ""}.`,
    alternates: { canonical: `/category/${params.slug}` },
    openGraph: { title: `${label} Clothing | Threadvale`, url: `/category/${params.slug}` },
  };
}

export default async function Page({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { type?: string; sort?: string };
}) {
  if (!isCategory(params.slug)) notFound();
  const label = CATEGORIES.find((c) => c.slug === params.slug)!.label;
  const all = (await getProductsByCategory(params.slug)).filter((p) => p.image);
  const types = Array.from(
    new Set(all.map((p) => p.type?.toLowerCase()).filter(Boolean) as string[])
  ).sort();
  const type = searchParams.type?.toLowerCase();
  const sort = parseSort(searchParams.sort);
  const products = sortProducts(type ? all.filter((p) => p.type?.toLowerCase() === type) : all, sort);
  const base = `/category/${params.slug}`;

  return (
    <>
      <PageHeader
        title={`${label}${type ? ` · ${type}` : ""}`}
        subtitle={`${products.length} item${products.length === 1 ? "" : "s"}`}
        actions={<SortSelect value={sort} params={type ? { type } : {}} />}
        chips={[
          { label: "All", href: base, active: !type },
          ...types.map((t) => ({
            label: t,
            href: `${base}?type=${encodeURIComponent(t)}`,
            active: type === t,
          })),
        ]}
      />
      <ProductGrid products={products} emptyText="No products found in this category yet."
        resetHref={type ? base : undefined}
      />
    </>
  );
}
