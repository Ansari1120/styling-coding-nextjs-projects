import { PrismaClient } from "@prisma/client";

declare global {
  var prisma: PrismaClient | undefined;
}

// Prefer DATABASE_URL (what the Prisma schema expects) but fall back to MONGO_URI,
// which the app already needs for mongoose. When neither is set (for example during
// a build), construct the client without overrides so nothing throws until a query runs.
const url = process.env.DATABASE_URL || process.env.MONGO_URI;

const client =
  globalThis.prisma ||
  new PrismaClient(url ? { datasources: { db: { url } } } : undefined);

if (process.env.NODE_ENV !== "production") globalThis.prisma = client;

export default client;
