"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useRecentlyViewed } from "@/lib/shopperStore";
import { effectivePrice, money } from "@/lib/shop";

export default function RecentlyViewed({ current }: { current: any }) {
  const { items, record } = useRecentlyViewed();
  useEffect(() => {
    record(current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id]);
  const others = items.filter((i) => i.id !== String(current.id)).slice(0, 6);
  if (!others.length) return null;
  return (
    <section aria-labelledby="rv-h" className="mt-16 border-t pt-8">
      <h2 id="rv-h" className="text-xl font-bold">Recently viewed</h2>
      <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {others.map((p) => (
          <li key={p.id}>
            <Link href={`/allProducts/${p.id}`} className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900">
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-gray-100">
                {p.image && (
                  <Image src={p.image} alt={p.name} fill sizes="(min-width:1024px) 16vw, 33vw" className="object-cover object-top transition group-hover:scale-105" />
                )}
              </div>
              <p className="mt-2 line-clamp-1 text-sm font-medium">{p.name}</p>
              <p className="text-sm text-gray-600">{money(effectivePrice(p))}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
