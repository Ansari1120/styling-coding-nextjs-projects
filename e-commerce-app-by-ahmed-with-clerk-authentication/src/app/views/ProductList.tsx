import Link from "next/link";
import ProductGrid from "@/components/sections/ProductGrid";
import { getAllProducts } from "@/lib/seo";

const ProductList = async () => {
  const all = (await getAllProducts()).filter((p) => p.image);
  if (!all.length) return null;
  const selected = [...all].sort(() => Math.random() - 0.5).slice(0, 4);
  return (
    <section aria-labelledby="featured-title" className="py-16">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Products</p>
          <h2 id="featured-title" className="mt-1 text-3xl font-bold">
            Check what we have
          </h2>
        </div>
        <Link href="/allProducts" className="text-sm font-medium underline-offset-4 hover:underline">
          View all
        </Link>
      </div>
      <ProductGrid products={selected} />
    </section>
  );
};

export default ProductList;
