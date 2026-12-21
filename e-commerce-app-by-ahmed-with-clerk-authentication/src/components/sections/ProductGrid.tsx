import Link from "next/link";
import { SearchX } from "lucide-react";
import ProductCard from "./ProductCard";
import type { ProductLite } from "@/lib/seo";

export default function ProductGrid({
  products,
  emptyText = "No products found.",
  resetHref,
}: {
  products: ProductLite[];
  emptyText?: string;
  /** When set (filtered views), offers a "Clear filters" link. */
  resetHref?: string;
}) {
  if (!products.length) {
    return (
      <div className="py-20 text-center">
        <SearchX className="mx-auto h-12 w-12 text-gray-400" aria-hidden="true" />
        <p className="mt-4 text-lg text-gray-700">{emptyText}</p>
        <div className="mt-5 flex justify-center gap-3">
          {resetHref && (
            <Link
              href={resetHref}
              className="rounded-full border border-gray-300 px-5 py-2 text-sm font-medium hover:border-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              Clear filters
            </Link>
          )}
          <Link
            href="/allProducts"
            className="rounded-full bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
          >
            Browse all products
          </Link>
        </div>
      </div>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard
            sourcePic={p.image}
            ProductName={p.name}
            Price={p.price}
            SalePrice={p.salePrice}
            type={p.type}
            item={p}
            priority={i < 4}
          />
        </li>
      ))}
    </ul>
  );
}
