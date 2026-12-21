import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Checkout cancelled", robots: { index: false } };

export default function CancelPage() {
  return (
    <section className="mx-auto max-w-xl px-2 py-16 text-center sm:py-24">
      <h1 className="text-2xl font-bold sm:text-3xl">Checkout cancelled</h1>
      <p className="mt-4 text-gray-600">No payment was taken. Your cart is still saved if you want to pick up where you left off.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/userCart" className="rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2">Back to cart</Link>
        <Link href="/allProducts" className="rounded-full border border-gray-300 px-6 py-3 text-sm font-medium hover:border-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2">Keep shopping</Link>
      </div>
    </section>
  );
}
