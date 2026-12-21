import { SITE_NAME, SITE_URL, escapeXml, excerpt, getAllPosts } from "@/lib/site";

export const revalidate = 3600;

export async function GET() {
  const posts = await getAllPosts(50);
  const items = posts
    .map((p) => {
      const url = `${SITE_URL}/blog/${p.id}`;
      return `<item><title>${escapeXml(p.title || "Untitled")}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${new Date(p.createdAt).toUTCString()}</pubDate><description>${escapeXml(excerpt(p.description, 300))}</description></item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><?xml-stylesheet type="text/xsl" href="/feed.xsl"?><rss version="2.0"><channel><title>${SITE_NAME}</title><link>${SITE_URL}</link><description>Latest posts from ${SITE_NAME}</description><language>en</language>${items}</channel></rss>`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}
