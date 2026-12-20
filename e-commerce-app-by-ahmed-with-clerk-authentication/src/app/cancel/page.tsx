import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Checkout cancelled", robots: { index: false } };

export default function CancelPage() {
  return (
    <section className="mx-auto max-w-xl py-24 text-center">
      <h1 className="text-3xl font-bold">Checkout cancelled</h1>
      <p className="mt-4 text-gray-600">No payment was taken. Your cart is still saved if you want to pick up where you left off.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/userCart" className="rounded bg-black px-6 py-3 text-white hover:bg-gray-800">Back to cart</Link>
        <Link href="/allProducts" className="rounded border px-6 py-3 hover:bg-gray-50">Keep shopping</Link>
      </div>
    </section>
  );
}
