import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { getWriteClient } from "@/lib/sanityWrite";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const key = process.env.STRIPE_SECRET_KEY;
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || !secret) {
    return NextResponse.json({ error: "Webhook not configured (STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET)" }, { status: 501 });
  }
  const stripe = new Stripe(key, { apiVersion: "2022-11-15" });

  const signature = req.headers.get("stripe-signature");
  const raw = await req.text();
  let event: Stripe.Event;
  try {
    if (!signature) throw new Error("missing signature");
    event = stripe.webhooks.constructEvent(raw, signature, secret);
  } catch (e: any) {
    return NextResponse.json({ error: `Invalid signature: ${e.message}` }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true, ignored: event.type });
  }

  const sanity = getWriteClient();
  if (!sanity) {
    return NextResponse.json({ error: "Sanity write token not configured (SANITY_API_WRITE_TOKEN)" }, { status: 500 });
  }

  try {
    const base = event.data.object as Stripe.Checkout.Session;
    const session = await stripe.checkout.sessions.retrieve(base.id, {
      expand: ["line_items.data.price.product", "payment_intent"],
    });
    const orderId = `order-${session.id}`;
    const alreadyExists = await sanity.fetch(`count(*[_id==$id])`, { id: orderId });

    const cd: any = session.customer_details || {};
    const ship: any = (session as any).shipping_details?.address || cd.address || {};
    const items = (session.line_items?.data || []).map((li: any) => {
      const prod = li.price?.product;
      const pid = prod?.metadata?.product_id as string | undefined;
      const qty = li.quantity || 1;
      const unit = (li.price?.unit_amount || 0) / 100;
      return {
        _key: li.id,
        _type: "orderItem",
        productId: pid,
        name: prod?.name || li.description,
        size: prod?.metadata?.size || undefined,
        quantity: qty,
        unitPrice: unit,
        lineTotal: (li.amount_total ?? li.amount_subtotal ?? unit * qty * 100) / 100,
      };
    });

    // Resolve Sanity document ids for product references (product.id -> _id).
    const pids = Array.from(new Set(items.map((i: any) => i.productId).filter(Boolean)));
    const docs: { _id: string; id: string; stock?: number }[] = pids.length
      ? await sanity.fetch(`*[_type=="product" && id in $pids]{_id, id, stock}`, { pids })
      : [];
    const docById = new Map(docs.map((d) => [d.id, d]));
    const cleanItems = items.map((i: any) => {
      const { productId, ...rest } = i;
      const d = docById.get(productId);
      return d ? { ...rest, productRef: { _type: "reference", _ref: d._id, _weak: true } } : rest;
    });

    const order = {
      _id: orderId,
      _type: "order",
      orderNumber: `ORD-${session.id.slice(-8).toUpperCase()}`,
      stripeSessionId: session.id,
      paymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id,
      // Guests have no Clerk account: keep the order, flag it, and never store a fake user id.
      clerkUserId: session.metadata?.guest === "true" ? undefined : session.metadata?.clerkUserId || undefined,
      isGuest: session.metadata?.guest === "true",
      customer: { name: cd.name, email: cd.email, phone: cd.phone },
      shippingAddress: {
        line1: ship.line1,
        line2: ship.line2,
        city: ship.city,
        state: ship.state,
        postalCode: ship.postal_code,
        country: ship.country,
      },
      items: cleanItems,
      subtotal: (session.amount_subtotal || 0) / 100,
      shipping: ((session as any).shipping_cost?.amount_total || 0) / 100,
      total: (session.amount_total || 0) / 100,
      currency: session.currency || "usd",
      status: "paid",
      createdAt: new Date((session.created || Date.now() / 1000) * 1000).toISOString(),
    };

    if (!alreadyExists) {
      const tx = sanity.transaction().createOrReplace(order as any);
      for (const it of items as any[]) {
        const d = it.productId ? docById.get(it.productId) : undefined;
        if (d && typeof d.stock === "number" && d.stock > 0) {
          tx.patch(d._id, (p) => p.dec({ stock: Math.min(d.stock as number, it.quantity) }));
        }
      }
      await tx.commit();
    }

    // Clear the buyer's persisted cart.
    const uid = session.metadata?.cartOwner || order.clerkUserId;
    if (uid && process.env.POSTGRES_URL) {
      try {
        const { cartTable, db } = await import("@/lib/drizzle");
        await db.delete(cartTable).where(eq(cartTable.user_id, uid));
      } catch (e) {
        console.log("cart cleanup failed", (e as Error).message);
      }
    }
    return NextResponse.json({ received: true, order: orderId, duplicate: !!alreadyExists });
  } catch (e: any) {
    console.log("webhook error", e.message);
    return NextResponse.json({ error: "Order processing failed" }, { status: 500 });
  }
}
