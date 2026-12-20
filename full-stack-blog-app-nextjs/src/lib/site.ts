import prisma from "@/lib/prismaClient";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://full-stack-blog-app-nextjs-1dqo.vercel.app"
).replace(/\/+$/, "");

export const SITE_NAME = "Blogista";
export const BLOGS_PER_PAGE = 6;

export function stripHtml(html: string | null | undefined): string {
  return (html ?? "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function excerpt(html: string | null | undefined, max = 155): string {
  const text = stripHtml(html);
  if (text.length <= max) return text;
  return text.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Never throws: returns empty results if the DB is unreachable. */
export async function getPublicPosts(page = 1) {
  try {
    const total = await prisma.post.count();
    const totalPages = Math.max(1, Math.ceil(total / BLOGS_PER_PAGE));
    const posts = await prisma.post.findMany({
      take: BLOGS_PER_PAGE,
      skip: (page - 1) * BLOGS_PER_PAGE,
      orderBy: { createdAt: "desc" },
    });
    return { posts, total, totalPages };
  } catch {
    return { posts: [], total: 0, totalPages: 1 };
  }
}

export async function getAllPosts(limit = 200) {
  try {
    return await prisma.post.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}

export async function getPostById(id: string) {
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  try {
    return await prisma.post.findUnique({ where: { id } });
  } catch {
    return null;
  }
}

import sanitizeHtml from "sanitize-html";

export function sanitizePostHtml(html: string | null | undefined): string {
  return sanitizeHtml(html ?? "", {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "h1", "h2", "u", "s"]),
    allowedAttributes: {
      a: ["href", "name", "target", "rel"],
      img: ["src", "alt", "width", "height"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      h1: "h2",
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer nofollow" }),
    },
  });
}
