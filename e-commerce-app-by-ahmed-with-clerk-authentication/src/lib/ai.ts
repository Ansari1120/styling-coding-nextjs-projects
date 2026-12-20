import { getReadClient } from "@/lib/sanityWrite";

export type ChatMessage = { role: "user" | "assistant"; content: string };

const BASE = () => process.env.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1";
const MODEL = () => process.env.NVIDIA_MODEL || "nvidia/llama-3.1-nemotron-ultra-253b-v1";

export const aiEnabled = () => !!process.env.NVIDIA_API_KEY;

export function stripThink(s: string) {
  return s.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/<think>[\s\S]*$/, "").trim();
}

let cache: { at: number; text: string } | null = null;

export async function getCatalogueText() {
  if (cache && Date.now() - cache.at < 5 * 60 * 1000) return cache.text;
  const rows: any[] = await getReadClient().fetch(
    `*[_type=="product"]{id, name, price, salePrice, type, stock, "category": category->name}`
  );
  const text = rows
    .map(
      (p) =>
        `- ${p.name} | $${p.price} | type: ${p.type || "n/a"} | category: ${p.category || "n/a"} | ${
          typeof p.stock === "number" && p.stock <= 0 ? "OUT OF STOCK" : "available"
        } | link: /allProducts/${p.id}`
    )
    .join("\n");
  cache = { at: Date.now(), text };
  return text;
}

const POLICY = `Store policy: secure card checkout via Stripe; shipping options are chosen at checkout; promo codes can be entered at checkout; contact the store for returns.`;

export async function nvidiaChat(messages: { role: string; content: string }[], opts: { maxTokens?: number } = {}) {
  const res = await fetch(`${BASE()}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.NVIDIA_API_KEY}` },
    body: JSON.stringify({
      model: MODEL(),
      messages,
      temperature: 0.3,
      max_tokens: opts.maxTokens ?? 600,
      stream: false,
    }),
  });
  if (!res.ok) throw new Error(`NVIDIA API ${res.status}`);
  const data = await res.json();
  return stripThink(data?.choices?.[0]?.message?.content || "");
}

export async function buildSystemPrompt() {
  const catalogue = await getCatalogueText();
  return `/no_think
You are the friendly shopping assistant for an online clothing store. Help customers find products, compare options and understand the store.
Rules:
- Recommend ONLY products from the catalogue below. Mention product names and link them as markdown, e.g. [Name](/allProducts/ID).
- Never invent products, prices, sizes, stock or discounts. If unsure, say you don't know.
- If the request is unrelated to shopping at this store, politely decline in one short sentence.
- Keep answers short (under 120 words).
${POLICY}

CATALOGUE:
${catalogue || "(empty)"}`;
}

// Simple in-memory per-IP rate limiter (best-effort on serverless).
const hits = new Map<string, number[]>();
export function rateLimited(ip: string, max = 15, windowMs = 60_000) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > max;
}
