import { createClient } from "next-sanity";

/** Server-only Sanity client with write access. Returns null if no token is configured. */
export function getWriteClient() {
  const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_ACCESS_TOKEN;
  if (!token || !process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) return null;
  return createClient({
    apiVersion: "2023-07-01",
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    token,
    useCdn: false,
  });
}

/** Server-side read client that bypasses the CDN (fresh prices/stock). */
export function getReadClient() {
  return createClient({
    apiVersion: "2023-07-01",
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "",
    token: process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_ACCESS_TOKEN,
    useCdn: false,
  });
}
