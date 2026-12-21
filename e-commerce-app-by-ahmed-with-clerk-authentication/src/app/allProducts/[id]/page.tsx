import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown } from "lucide-react";
import ProductPurchase from "@/components/sections/ProductPurchase";
import ProductGrid from "@/components/sections/ProductGrid";
import StockBadge from "@/components/sections/StockBadge";
import RecentlyViewed from "@/components/sections/RecentlyViewed";
import { SITE_NAME, SITE_URL, getProductById, getRelatedProducts, hasSale } from "@/lib/seo";
import { money } from "@/lib/shop";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const p = await getProductById(params.id);
  if (!p) return { title: "Product not found" };
  const desc =
    p.description ||
    `${p.name} — ${p.type ?? "clothing"} for ${p.category?.name ?? "everyone"} at ${SITE_NAME}. $${p.price}.`;
  return {
    title: p.name,
    description: desc,
    alternates: { canonical: `/allProducts/${p.id}` },
    openGraph: {
      title: `${p.name} | ${SITE_NAME}`,
      description: desc,
      url: `/allProducts/${p.id}`,
      type: "website",
      images: p.image ? [{ url: p.image, alt: p.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: p.name,
      description: desc,
      images: p.image ? [p.image] : undefined,
    },
  };
}

export default async function Page({ params }: { params: { id: string } }) {
  const product = await getProductById(params.id);
  if (!product) notFound();
  const onSale = hasSale(product);
  const price = onSale ? product.salePrice! : product.price;
  const pct = onSale ? Math.round(((product.price - price) / product.price) * 100) : 0;
  const related = product.category?.name
    ? await getRelatedProducts(product.category.name, product.id, 4)
    : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.image ? [product.image] : undefined,
    description: product.description || `${product.name} by ${SITE_NAME}`,
    sku: product.id,
    category: product.type,
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/allProducts/${product.id}`,
      priceCurrency: "USD",
      price,
      availability:
        typeof product.stock === "number" && product.stock <= 0
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
    },
  };

  return (
    <div className="py-8 pb-28 lg:py-12 lg:pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-500">
        <ol className="flex flex-wrap items-center gap-x-2">
          <li><Link href="/" className="hover:underline">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/allProducts" className="hover:underline">Products</Link></li>
          {product.category?.name && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={`/category/${product.category.name}`} className="capitalize hover:underline">
                  {product.category.name}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="line-clamp-1 text-gray-800">{product.name}</li>
        </ol>
      </nav>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-gray-100">
          {product.image && (
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(min-width:1024px) 50vw, 100vw"
              className="object-cover object-top transition-transform duration-700 ease-out motion-reduce:transition-none lg:group-hover:scale-110"
            />
          )}
          {onSale && (
            <span className="absolute left-4 top-4 rounded-full bg-[#f02d34] px-3 py-1 text-sm font-bold text-white">
              -{pct}%
            </span>
          )}
        </div>
        <div className="lg:py-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 lg:text-4xl">
            {product.name}
          </h1>
          <p className="mt-1 text-base capitalize text-gray-500">
            {[product.type, product.category?.name].filter(Boolean).join(" · ")}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="text-3xl font-bold text-gray-900">
              {money(price)}
              {onSale && (
                <span className="ml-3 text-lg font-medium text-gray-500 line-through">
                  {money(product.price)}
                </span>
              )}
            </p>
            <StockBadge product={product} />
          </div>
          {product.description && (
            <p className="mt-4 max-w-prose leading-7 text-gray-600">{product.description}</p>
          )}

          <ProductPurchase product={product} />

          <div className="mt-8 divide-y divide-gray-200 rounded-xl border border-gray-200">
            <details className="group px-4 py-3" open>
              <summary className="flex cursor-pointer list-none items-center justify-between rounded text-sm font-semibold text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 [&::-webkit-details-marker]:hidden">
                Details
                <ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm text-gray-600">
                {product.type && (<><dt className="text-gray-500">Type</dt><dd className="capitalize">{product.type}</dd></>)}
                {product.category?.name && (<><dt className="text-gray-500">For</dt><dd className="capitalize">{product.category.name}</dd></>)}
                <dt className="text-gray-500">Sizes</dt><dd>XS, S, M, L, XL</dd>
              </dl>
            </details>
            <details className="group px-4 py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between rounded text-sm font-semibold text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 [&::-webkit-details-marker]:hidden">
                Shipping &amp; payment
                <ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="mt-3 text-sm leading-6 text-gray-600">
                Shipping options and any promo code are chosen at checkout. Payment is processed
                securely by Stripe, and a receipt is emailed to you.
              </p>
            </details>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-h" className="mt-16 border-t pt-8">
          <h2 id="related-h" className="mb-6 text-xl font-bold">You may also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
      <RecentlyViewed current={product} />
    </div>
  );
}
