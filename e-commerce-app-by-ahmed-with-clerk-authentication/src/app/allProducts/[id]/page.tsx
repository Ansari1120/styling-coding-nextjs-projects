import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/components/sections/AddToCart";
import Quantity from "@/components/sections/Quantity";
import Sizes from "@/components/sections/Sizes";
import { SITE_NAME, SITE_URL, getProductById, hasSale } from "@/lib/seo";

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
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <div className="py-8 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-500">
        <Link href="/" className="hover:underline">Home</Link>
        {" / "}
        <Link href="/allProducts" className="hover:underline">Products</Link>
        {product.category?.name && (
          <>
            {" / "}
            <Link href={`/category/${product.category.name}`} className="capitalize hover:underline">
              {product.category.name}
            </Link>
          </>
        )}
      </nav>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-gray-100">
          {product.image && (
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(min-width:1024px) 50vw, 100vw"
              className="object-cover object-top"
            />
          )}
        </div>
        <div className="lg:py-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 lg:text-5xl">
            {product.name}
          </h1>
          <p className="mt-2 text-lg capitalize text-gray-500">{product.type}</p>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            ${price}
            {onSale && (
              <span className="ml-3 text-lg font-medium text-gray-400 line-through">
                ${product.price}
              </span>
            )}
          </p>
          {product.description && (
            <p className="mt-4 max-w-prose text-gray-600">{product.description}</p>
          )}
          <div className="mt-8">
            <h2 className="text-sm font-semibold uppercase tracking-wide">Select size</h2>
            <Sizes />
          </div>
          <div className="mt-6 flex items-center gap-x-3">
            <h2 className="text-lg font-semibold">Quantity:</h2>
            <Quantity productId={product.id} />
          </div>
          <div className="mt-2">
            <AddToCart item={product} />
          </div>
        </div>
      </div>
    </div>
  );
}
