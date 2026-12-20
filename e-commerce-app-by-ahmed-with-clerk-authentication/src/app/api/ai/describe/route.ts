import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs";
import { aiEnabled, nvidiaChat, rateLimited } from "@/lib/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Protected: used by the Studio "Generate description" action (Clerk session cookie).
export async function POST(req: NextRequest) {
  const { userId } = auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!aiEnabled()) return NextResponse.json({ error: "AI not configured" }, { status: 503 });
  if (rateLimited(userId, 10)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const { name, type, category } = await req.json().catch(() => ({}));
  if (!name || typeof name !== "string") return NextResponse.json({ error: "name required" }, { status: 400 });
  try {
    const description = await nvidiaChat(
      [
        { role: "system", content: "/no_think\nYou write concise, honest e-commerce product descriptions (max 60 words, no emojis, no invented specs)." },
        { role: "user", content: `Product: ${name.slice(0, 120)}\nType: ${String(type || "").slice(0, 60)}\nCategory: ${String(category || "").slice(0, 60)}` },
      ],
      { maxTokens: 200 }
    );
    return NextResponse.json({ description });
  } catch {
    return NextResponse.json({ error: "AI unavailable" }, { status: 502 });
  }
}
