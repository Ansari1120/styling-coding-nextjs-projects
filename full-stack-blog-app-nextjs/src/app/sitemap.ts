import type { MetadataRoute } from "next";
import { SITE_URL, getAllPosts } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts(1000);
  return [
    { url: `${SITE_URL}/`  },
    { url: `${SITE_URL}/blog`  },
    { url: `${SITE_URL}/about`  },
    { url: `${SITE_URL}/contact` },
    { url: `${SITE_URL}/privacy` },
    { url: `${SITE_URL}/terms` },
    ...posts.map((p) => ({
      url: `${SITE_URL}/blog/${p.id}`,
      lastModified: p.updatedAt ,
    })),
  ];
}
