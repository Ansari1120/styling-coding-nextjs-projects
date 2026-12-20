import Link from "next/link";
import ProductCard from "./ProductCard";
import type { ProductLite } from "@/lib/seo";

export default function ProductGrid({
  products,
  emptyText = "No products found.",
}: {
  products: ProductLite[];
  emptyText?: string;
}) {
  if (!products.length) {
    return (
      <div className="py-24 text-center">
        <p className="text-lg text-gray-600">{emptyText}</p>
        <Link
          href="/allProducts"
          className="mt-4 inline-block rounded-full bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          Browse all products
        </Link>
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
