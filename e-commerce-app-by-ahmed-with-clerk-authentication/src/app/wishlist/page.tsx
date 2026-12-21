"use client";
import Image from "next/image";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useWishlist } from "@/lib/shopperStore";
import { effectivePrice, money } from "@/lib/shop";
import { LoadingRegion, ProductGridSkeleton } from "@/components/ui/skeleton";

export default function WishlistPage() {
  const { items, remove } = useWishlist();
  // The list lives in localStorage, so wait for mount instead of flashing the empty state.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div className="py-10">
      <h1 className="text-3xl font-bold tracking-tight">Your wishlist</h1>
      <p className="mt-1 text-sm text-gray-500">Saved on this device. No account needed.</p>
      {!mounted ? (
        <LoadingRegion label="Loading wishlist…" className="mt-8">
          <ProductGridSkeleton count={4} />
        </LoadingRegion>
      ) : !items.length ? (
        <div className="py-20 text-center">
          <Heart className="mx-auto h-12 w-12 text-gray-400" aria-hidden="true" />
          <p className="mt-4 text-lg text-gray-600">Nothing saved yet. Tap the heart on any product.</p>
          <Link href="/allProducts" className="mt-4 inline-block rounded-full bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2">
            Browse products
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => (
            <li key={p.id} className="relative">
              <Link href={`/allProducts/${p.id}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-gray-100">
                  {p.image && (
                    <Image src={p.image} alt={p.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover object-top transition group-hover:scale-105" />
                  )}
                </div>
                <p className="mt-3 line-clamp-1 font-semibold">{p.name}</p>
                <p className="font-bold">{money(effectivePrice(p))}</p>
              </Link>
              <button
                type="button"
                onClick={() => remove(p.id)}
                aria-label={`Remove ${p.name} from wishlist`}
                className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
