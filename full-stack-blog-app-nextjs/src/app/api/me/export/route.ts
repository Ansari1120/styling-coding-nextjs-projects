import { NextResponse } from "next/server";
import { getAccount } from "@/lib/account";
import prisma from "@/lib/prismaClient";

export const dynamic = "force-dynamic";

/** Download everything we hold about the signed-in user as JSON (never includes password hashes). */
export async function GET() {
  const r = await getAccount();
  if ("error" in r) return NextResponse.json({ error: r.error }, { status: r.status });
  const { account } = r;
  const posts = await prisma.post.findMany({
    where: { authorName: account.name },
    orderBy: { createdAt: "desc" },
  });
  const body = {
    exportedAt: new Date().toISOString(),
    profile: { name: account.name, email: account.email, image: account.image },
    posts: posts.map((p) => ({
      id: p.id,
      title: p.title,
      html: p.description,
      likes: p.blogLikes ?? 0,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    })),
  };
  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="blogista-my-data.json"',
      "Cache-Control": "no-store",
    },
  });
}
