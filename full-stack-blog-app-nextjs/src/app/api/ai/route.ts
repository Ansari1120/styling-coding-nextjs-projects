import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { options } from "../auth/[...nextauth]/options";
import {
  AiAction,
  aiEnabled,
  buildMessages,
  callNemotron,
  parseSeo,
  toPlainText,
} from "@/lib/ai";

export const dynamic = "force-dynamic";

const ACTIONS: AiAction[] = ["seo", "outline", "summary", "rewrite"];

// In-memory limiter: per server instance only (resets on cold start).
const hits = new Map<string, number[]>();
const LIMIT = 10;
const WINDOW_MS = 60_000;

function limited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

export async function GET() {
  return NextResponse.json({ enabled: aiEnabled() });
}

export async function POST(req: Request) {
  const session = await getServerSession(options);
  const email = session?.user?.email;
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!aiEnabled()) {
    return NextResponse.json({ error: "AI not configured" }, { status: 503 });
  }
  if (limited(email)) {
    return NextResponse.json(
      { error: "Too many requests, try again in a minute" },
      { status: 429 }
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const action = body?.action as AiAction;
  if (!ACTIONS.includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
  const title = String(body?.title ?? "").slice(0, 300);
  const content = toPlainText(typeof body?.content === "string" ? body.content : "");
  const tone = String(body?.tone ?? "").slice(0, 40);
  if (!title && !content) {
    return NextResponse.json({ error: "title or content required" }, { status: 400 });
  }

  try {
    const text = await callNemotron(buildMessages(action, title, content, tone));
    if (action === "seo") {
      return NextResponse.json({ action, result: parseSeo(text) });
    }
    return NextResponse.json({ action, result: text });
  } catch (err) {
    console.error("AI error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "AI request failed" }, { status: 502 });
  }
}
