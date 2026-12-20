export type AiAction = "seo" | "outline" | "summary" | "rewrite";

const MAX_CHARS = 6000;

export function aiEnabled(): boolean {
  return Boolean(process.env.NVIDIA_API_KEY);
}

export function toPlainText(input: string | undefined): string {
  return (input ?? "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_CHARS);
}

export function stripThink(text: string): string {
  return text
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/^[\s\S]*?<\/think>/i, "")
    .trim();
}

export function buildMessages(
  action: AiAction,
  title: string,
  content: string,
  tone: string
) {
  const base =
    "You are an expert blog editor. Respond directly without preamble. ";
  const material = `Title: ${title || "(none)"}\n\nContent:\n${content || "(none)"}`;
  switch (action) {
    case "seo":
      return [
        {
          role: "system",
          content:
            base +
            'Return ONLY a strict JSON object: {"title": string (max 60 chars), "metaDescription": string (max 155 chars), "tags": string[] (3 to 6 short tags)}. No markdown, no extra text.',
        },
        { role: "user", content: material },
      ];
    case "outline":
      return [
        {
          role: "system",
          content:
            base +
            "Produce a clear blog post outline as a markdown bulleted list with headings and 2-3 sub-points each.",
        },
        { role: "user", content: material },
      ];
    case "summary":
      return [
        {
          role: "system",
          content: base + "Summarize the post in 3 concise sentences (TL;DR).",
        },
        { role: "user", content: material },
      ];
    case "rewrite":
      return [
        {
          role: "system",
          content:
            base +
            `Rewrite the content to improve clarity and flow in a ${tone || "professional"} tone. Keep the meaning and return plain text only.`,
        },
        { role: "user", content: material },
      ];
  }
}

export async function callNemotron(
  messages: { role: string; content: string }[]
): Promise<string> {
  const base = process.env.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1";
  const res = await fetch(`${base.replace(/\/+$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.NVIDIA_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.NVIDIA_MODEL || "nvidia/llama-3.1-nemotron-ultra-253b-v1",
      messages,
      temperature: 0.4,
      max_tokens: 800,
      stream: false,
    }),
    signal: AbortSignal.timeout(45000),
  });
  if (!res.ok) throw new Error(`AI upstream error ${res.status}`);
  const json = await res.json();
  const text = json?.choices?.[0]?.message?.content;
  if (typeof text !== "string") throw new Error("AI returned no content");
  return stripThink(text);
}

export function parseSeo(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("No JSON in AI output");
  const obj = JSON.parse(text.slice(start, end + 1));
  if (
    typeof obj.title !== "string" ||
    typeof obj.metaDescription !== "string" ||
    !Array.isArray(obj.tags)
  ) {
    throw new Error("Invalid SEO JSON");
  }
  return {
    title: obj.title.slice(0, 60),
    metaDescription: obj.metaDescription.slice(0, 155),
    tags: obj.tags.filter((t: unknown) => typeof t === "string").slice(0, 6),
  };
}
