import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getCartOwner } from "@/lib/cartOwner";
import { getReadClient } from "@/lib/sanityWrite";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cents = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 ? n : fallback;
};

export async function POST(request: NextRequest) {
  // Signed-in shoppers and guests can both check out.
  const owner = await getCartOwner(false);
  if (!owner) return NextResponse.json({ message: "Your cart is empty" }, { status: 400 });

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return NextResponse.json({ message: "Stripe not configured" }, { status: 501 });
  const stripe = new Stripe(key, { apiVersion: "2022-11-15" });

  try {
    const body = await request.json();
    if (!Array.isArray(body) || body.length === 0) {
      return NextResponse.json({ message: "No Data Found" });
    }

    // Only trust product ids, size and quantity from the client; prices come from Sanity.
    const ids = Array.from(new Set(body.map((i: any) => String(i.product_id))));
    const products: any[] = await getReadClient().fetch(
      `*[_type=="product" && id in $ids]{id, name, price, salePrice, stock}`,
      { ids }
    );
    const byId = new Map(products.map((p) => [p.id, p]));

    const lineItems: any[] = [];
    const meta: string[] = [];
    for (const item of body) {
      const p = byId.get(String(item.product_id));
      if (!p || typeof p.price !== "number") {
        return NextResponse.json({ message: `Unknown product ${item.product_id}` }, { status: 400 });
      }
      const quantity = Math.min(10, Math.max(1, Math.floor(Number(item.quantity) || 1)));
      if (typeof p.stock === "number" && p.stock < quantity) {
        return NextResponse.json({ message: `${p.name} is out of stock` }, { status: 409 });
      }
      const size = item.size ? String(item.size).slice(0, 20) : "";
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            name: size ? `${p.name} (${size})` : p.name,
            metadata: { product_id: p.id, size },
          },
          // Charge the sale price when one is validly set, so the price shown is the price paid.
          unit_amount: Math.round(
            (typeof p.salePrice === "number" && p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price) * 100
          ),
        },
        quantity,
        adjustable_quantity: { enabled: true, minimum: 1, maximum: 10 },
      });
      meta.push(`${p.id}:${quantity}`);
    }

    const origin =
      request.headers.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;

    const session = await stripe.checkout.sessions.create({
      submit_type: "pay",
      mode: "payment",
      payment_method_types: ["card"],
      billing_address_collection: "auto",
      shipping_address_collection: { allowed_countries: ["US", "CA", "GB", "AU", "PK", "AE", "DE", "FR"] },
      // Defined inline so checkout works with any Stripe account (no account-specific rate ids).
      // Prices in cents; override with SHIPPING_STANDARD_CENTS / SHIPPING_EXPRESS_CENTS.
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { amount: cents(process.env.SHIPPING_STANDARD_CENTS, 500), currency: "usd" },
            display_name: "Standard shipping",
          },
        },
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { amount: cents(process.env.SHIPPING_EXPRESS_CENTS, 1500), currency: "usd" },
            display_name: "Express shipping",
          },
        },
      ],
      invoice_creation: { enabled: true },
      allow_promotion_codes: true,
      client_reference_id: owner.id,
      metadata: {
        cartOwner: owner.id,
        guest: owner.isGuest ? "true" : "false",
        ...(owner.isGuest ? {} : { clerkUserId: owner.id }),
        items: meta.join(",").slice(0, 490),
      },
      line_items: lineItems,
      phone_number_collection: { enabled: true },
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cancel`,
    });
    return NextResponse.json({ session });
  } catch (err: any) {
    console.log("[stripe-session]", err?.type, err?.code, err?.message);
    return NextResponse.json(
      {
        message: "We could not start checkout right now. Please try again in a moment.",
        // Safe diagnostic only (never the provider message, which can contain key fragments).
        code: String(err?.code ?? err?.type ?? "unknown").slice(0, 60),
      },
      { status: 500 }
    );
  }
}
