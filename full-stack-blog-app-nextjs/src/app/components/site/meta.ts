import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export function pageMeta(title: string, description: string, path: string): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "Blogista", title, description, url },
    twitter: { card: "summary", title, description },
  };
}

export const CONTACT_EMAIL = "ahmedaliansari506@gmail.com";
