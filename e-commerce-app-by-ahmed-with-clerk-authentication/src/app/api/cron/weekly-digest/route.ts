import { NextResponse } from "next/server";
import { getWriteClient } from "@/lib/sanityWrite";
import { SITE_NAME } from "@/lib/seo";
import { DigestProduct, digestEmail, safeEqual, sendEmail, unsubscribeUrl } from "@/lib/newsletter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const STATE_ID = "newsletter-state";
const MAX_RECIPIENTS = 100; // per run (Brevo free plan allows 300/day)
const DEFAULT_DAYS = 7;
const MAX_DAYS = 30;

/**
 * Weekly new-arrivals digest. Called by Vercel Cron (see vercel.json), which sends
 * `Authorization: Bearer $CRON_SECRET`. Only products created since the last digest
 * are included, and nothing is sent when there is nothing new.
 *
 * Test mode (same auth): ?to=<subscribed email>&days=<n>  sends one digest to that
 * address only, looking back n days, and does not move the "last sent" marker.
 * Add &dry=1 to see what would be sent without sending.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ ok: false, error: "CRON_SECRET is not configured" }, { status: 503 });
  }
  const auth = req.headers.get("authorization") || "";
  if (!safeEqual(auth, `Bearer ${secret}`)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const client = getWriteClient();
  if (!client) {
    return NextResponse.json({ ok: false, error: "Sanity write client not configured" }, { status: 503 });
  }

  const url = new URL(req.url);
  const testTo = url.searchParams.get("to")?.trim().toLowerCase() || "";
  const dry = url.searchParams.get("dry") === "1";
  const isTest = !!testTo;
  const daysParam = Number(url.searchParams.get("days"));

  const state = await client.fetch<{ lastDigestAt?: string } | null>(
    `*[_id == $id][0]{lastDigestAt}`,
    { id: STATE_ID }
  );
  const floor = Date.now() - MAX_DAYS * 86_400_000;
  let sinceMs: number;
  if (isTest && daysParam > 0) sinceMs = Date.now() - Math.min(daysParam, 365) * 86_400_000;
  else if (state?.lastDigestAt) sinceMs = Math.max(new Date(state.lastDigestAt).getTime(), floor);
  else sinceMs = Date.now() - DEFAULT_DAYS * 86_400_000;
  const since = new Date(sinceMs).toISOString();

  const products = await client.fetch<DigestProduct[]>(
    `*[_type == "product" && defined(id) && _createdAt > $since && (!defined(stock) || stock > 0)]
      | order(_createdAt desc)[0...8]{ id, name, price, salePrice, type, "image": image.asset->url }`,
    { since }
  );
  if (!products.length) {
    return NextResponse.json({ ok: true, sent: 0, since, reason: "No new products since the last digest" });
  }

  const subscribers = await client.fetch<{ _id: string; email: string; unsubscribeToken?: string }[]>(
    isTest
      ? `*[_type == "subscriber" && status == "subscribed" && email == $to][0...1]{_id, email, unsubscribeToken}`
      : `*[_type == "subscriber" && status == "subscribed"] | order(subscribedAt asc)[0...${MAX_RECIPIENTS}]{_id, email, unsubscribeToken}`,
    { to: testTo }
  );
  if (!subscribers.length) {
    return NextResponse.json({
      ok: true,
      sent: 0,
      since,
      products: products.length,
      reason: isTest ? "That address is not a subscribed subscriber" : "No subscribers",
    });
  }
  if (dry) {
    return NextResponse.json({ ok: true, dry: true, since, products: products.map((p) => p.name), recipients: subscribers.length });
  }

  const subject = `New this week at ${SITE_NAME}`;
  let sent = 0;
  let failed = 0;
  // Small concurrency keeps us inside the function time limit.
  const queue = [...subscribers];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let s = queue.shift(); s; s = queue.shift()) {
        if (!s.unsubscribeToken) continue;
        const unsub = unsubscribeUrl(s._id, s.unsubscribeToken);
        const ok = await sendEmail(s.email, subject, digestEmail(products, unsub), {
          "List-Unsubscribe": `<${unsub}>`,
        });
        if (ok) sent++;
        else failed++;
      }
    })
  );

  if (!isTest && sent > 0 && failed === 0 && subscribers.length < MAX_RECIPIENTS) {
    await client.createOrReplace({ _id: STATE_ID, _type: "newsletterState", lastDigestAt: new Date().toISOString() });
  }
  return NextResponse.json({ ok: true, test: isTest, sent, failed, since, products: products.map((p) => p.name) });
}
