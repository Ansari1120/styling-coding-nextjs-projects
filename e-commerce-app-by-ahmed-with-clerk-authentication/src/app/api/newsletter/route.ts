import { NextResponse } from "next/server";
import { getWriteClient } from "@/lib/sanityWrite";
import { EMAIL_RE, newToken, sendWelcomeEmail, subscriberId, unsubscribeUrl } from "@/lib/newsletter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 5;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(ip)) {
    return NextResponse.json({ ok: false, error: "Too many attempts. Try again in a minute." }, { status: 429 });
  }
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  // Honeypot: bots fill the hidden field; pretend success.
  if (body?.website) return NextResponse.json({ ok: true, emailed: false });

  const email = String(body?.email ?? "").trim().toLowerCase();
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
  }

  const client = getWriteClient();
  if (!client) {
    console.error("[newsletter] Sanity write client not configured");
    return NextResponse.json({ ok: false, error: "Subscriptions are temporarily unavailable." }, { status: 503 });
  }

  const id = subscriberId(email);
  try {
    const existing = await client.fetch<{ status?: string; unsubscribeToken?: string; welcomeEmailedAt?: string } | null>(
      `*[_id == $id][0]{status, unsubscribeToken, welcomeEmailedAt}`,
      { id }
    );
    if (existing) {
      // Idempotent: already on the list. Re-activate if they had unsubscribed, but don't re-email.
      if (existing.status === "unsubscribed") {
        await client.patch(id).set({ status: "subscribed" }).commit();
      }
      // If their welcome email never went out (provider was not set up yet), send it now.
      if (!existing.welcomeEmailedAt && existing.unsubscribeToken) {
        const sent = await sendWelcomeEmail(email, unsubscribeUrl(id, existing.unsubscribeToken));
        if (sent) await client.patch(id).set({ welcomeEmailedAt: new Date().toISOString() }).commit();
        return NextResponse.json({ ok: true, emailed: sent, existing: true });
      }
      return NextResponse.json({ ok: true, emailed: false, existing: true });
    }
    const token = newToken();
    await client.createIfNotExists({
      _id: id,
      _type: "subscriber",
      email,
      subscribedAt: new Date().toISOString(),
      source: typeof body?.source === "string" ? body.source.slice(0, 40) : "website",
      status: "subscribed",
      unsubscribeToken: token,
    });
    const emailed = await sendWelcomeEmail(email, unsubscribeUrl(id, token));
    if (emailed) await client.patch(id).set({ welcomeEmailedAt: new Date().toISOString() }).commit();
    return NextResponse.json({ ok: true, emailed });
  } catch (e) {
    console.error("[newsletter] store failed:", (e as Error).message);
    return NextResponse.json({ ok: false, error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
