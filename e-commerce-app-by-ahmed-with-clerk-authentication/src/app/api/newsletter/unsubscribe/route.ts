import { getWriteClient } from "@/lib/sanityWrite";
import { safeEqual } from "@/lib/newsletter";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const page = (msg: string, status = 200) =>
  new Response(
    `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${SITE_NAME} newsletter</title></head><body style="font-family:Helvetica,Arial,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#f3f4f6"><div style="background:#fff;padding:32px;border-radius:16px;max-width:420px;text-align:center"><h1 style="font-size:20px;margin:0 0 8px">${msg}</h1><a href="${SITE_URL}" style="color:#111827">Back to ${SITE_NAME}</a></div></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8" } }
  );

export async function GET(req: Request) {
  const u = new URL(req.url);
  const id = u.searchParams.get("id") || "";
  const token = u.searchParams.get("token") || "";
  if (!/^subscriber-[a-f0-9]{32}$/.test(id) || !token) return page("Invalid unsubscribe link.", 400);
  const client = getWriteClient();
  if (!client) return page("Unavailable right now. Please try again later.", 503);
  try {
    const doc = await client.fetch<{ unsubscribeToken?: string } | null>(`*[_id == $id][0]{unsubscribeToken}`, { id });
    if (!doc?.unsubscribeToken || !safeEqual(doc.unsubscribeToken, token)) return page("Invalid unsubscribe link.", 400);
    await client.patch(id).set({ status: "unsubscribed" }).commit();
    return page("You've been unsubscribed.");
  } catch (e) {
    console.error("[newsletter] unsubscribe failed:", (e as Error).message);
    return page("Something went wrong. Please try again.", 500);
  }
}
