import { NextRequest, NextResponse } from "next/server";
import { aiEnabled, buildSystemPrompt, nvidiaChat, rateLimited } from "@/lib/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ enabled: aiEnabled() });
}

export async function POST(req: NextRequest) {
  if (!aiEnabled()) return NextResponse.json({ error: "AI not configured" }, { status: 503 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many requests, slow down." }, { status: 429 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const msgs = (Array.isArray(body?.messages) ? body.messages : [])
    .filter((m: any) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-8)
    .map((m: any) => ({ role: m.role, content: m.content.slice(0, 1000) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") {
    return NextResponse.json({ error: "A user message is required" }, { status: 400 });
  }
  try {
    const system = await buildSystemPrompt();
    const reply = await nvidiaChat([{ role: "system", content: system }, ...msgs]);
    return NextResponse.json({ reply: reply || "Sorry, I couldn't come up with an answer." });
  } catch (e: any) {
    console.log("ai chat error", e.message);
    return NextResponse.json({ error: "The assistant is unavailable right now." }, { status: 502 });
  }
}
