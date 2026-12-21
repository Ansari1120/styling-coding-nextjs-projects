"use client";
import { useState } from "react";
import { Lock } from "lucide-react";
import { toast } from "react-hot-toast";
import getStipePromise from "@/lib/stripe";
import { money, sizeLabel } from "@/lib/shop";
import type { CartLine } from "./userCartDetails";

/** Sticky order summary. Checkout still posts to /api/stripe-session (prices are re-read from Sanity there). */
const OrderSummary = ({ lines, disabled = false }: { lines: CartLine[]; disabled?: boolean }) => {
  const [redirecting, setRedirecting] = useState(false);

  const items = lines.reduce((n, l) => n + l.row.quantity, 0);
  const subtotal = lines.reduce((n, l) => n + l.total, 0);
  const blocked = lines.some((l) => l.unavailable || l.lowStock);

  const checkout = async () => {
    if (redirecting || !lines.length || blocked) return;
    setRedirecting(true);
    try {
      const stripe = await getStipePromise();
      const response = await fetch("/api/stripe-session/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-cache",
        body: JSON.stringify(
          lines.map((l) => ({
            product_id: l.row.product_id,
            quantity: l.row.quantity,
            size: l.row.size ? sizeLabel(l.row.size) : "",
          }))
        ),
      });
      const data = await response.json().catch(() => ({}));
      if (data.session && stripe) {
        const result = await stripe.redirectToCheckout({ sessionId: data.session.id });
        if (result?.error) throw new Error(result.error.message);
        return; // browser is navigating to Stripe; keep the button disabled
      }
      toast.error(
        typeof data === "string"
          ? data
          : data?.message || "Could not start checkout. Please try again."
      );
    } catch (e) {
      toast.error((e as Error)?.message || "Could not start checkout. Please try again.");
    }
    setRedirecting(false);
  };

  return (
    <aside
      aria-labelledby="summary-h"
      className="rounded-2xl border border-gray-200 bg-gray-50 p-6 lg:sticky lg:top-24"
    >
      <h2 id="summary-h" className="text-xl font-bold text-gray-900">Order summary</h2>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-gray-600">Items</dt>
          <dd className="font-medium tabular-nums">{items}</dd>
        </div>
        <div className="flex justify-between border-t border-gray-200 pt-3 text-base">
          <dt className="font-semibold">Subtotal</dt>
          <dd className="font-bold tabular-nums">{money(subtotal)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs leading-5 text-gray-600">
        Shipping and promo codes are applied at checkout.
      </p>
      <button
        type="button"
        onClick={checkout}
        disabled={!lines.length || redirecting || disabled || blocked}
        className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-full bg-gray-900 px-6 text-base font-semibold text-white transition hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Lock className="mr-2 h-4 w-4" aria-hidden="true" />
        {redirecting ? "Redirecting to Stripe…" : "Checkout securely"}
      </button>
      <p className="mt-3 text-center text-xs text-gray-500">Secure payment by Stripe</p>
    </aside>
  );
};

export default OrderSummary;
