import { NextResponse } from "next/server";
import { getAccount } from "@/lib/account";
import { User } from "@/model/userModel";
import prisma from "@/lib/prismaClient";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";

export async function GET() {
  const r = await getAccount();
  if ("error" in r) return NextResponse.json({ error: r.error }, { status: r.status });
  const { account } = r;
  let posts = 0;
  let likes = 0;
  try {
    const mine = await prisma.post.findMany({
      where: { authorName: account.name },
      select: { blogLikes: true },
    });
    posts = mine.length;
    likes = mine.reduce((n, p) => n + (p.blogLikes ?? 0), 0);
  } catch {
    /* stats are optional */
  }
  return NextResponse.json({ ...account, stats: { posts, likes } });
}

export async function PATCH(req: Request) {
  const r = await getAccount();
  if ("error" in r) return NextResponse.json({ error: r.error }, { status: r.status });
  const { account } = r;

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : account.name;
  if (name.length < 2 || name.length > 60) {
    return NextResponse.json({ error: "Name must be 2 to 60 characters." }, { status: 400 });
  }
  let image = account.image;
  if (typeof body.image === "string") {
    image = body.image.trim();
    if (image && (!/^https:\/\//i.test(image) || image.length > 600)) {
      return NextResponse.json({ error: "Photo must be an https image URL." }, { status: 400 });
    }
  }

  if (account.kind === "user") {
    await User.updateOne({ email: account.email }, { $set: { name, avtar: image } });
  } else {
    await prisma.admin.update({ where: { email: account.email }, data: { name, image } });
  }

  // Posts are linked to their author by name, so keep them attached after a rename.
  if (name !== account.name || image !== account.image) {
    try {
      await prisma.post.updateMany({
        where: { authorName: account.name },
        data: { authorName: name, authorImg: image || null },
      });
    } catch (e) {
      console.log("post author sync failed");
    }
  }
  return NextResponse.json({ ok: true, name, image });
}

/**
 * Delete the signed-in account. The profile record is removed; the person's posts and
 * comments stay (community content) but are anonymised so nothing identifies them.
 */
export async function DELETE(req: Request) {
  const r = await getAccount();
  if ("error" in r) return NextResponse.json({ error: r.error }, { status: r.status });
  const { account } = r;

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (body.confirm !== "DELETE") {
    return NextResponse.json({ error: 'Type DELETE to confirm.' }, { status: 400 });
  }
  if (account.hasPassword) {
    let hash: string | undefined;
    if (account.kind === "user") {
      const u: any = await User.findOne({ email: account.email });
      hash = u?.password;
    } else {
      const a = await prisma.admin.findUnique({ where: { email: account.email } });
      hash = a?.hashedPassword ?? undefined;
    }
    if (!hash || !(await bcrypt.compare(String(body.password ?? ""), hash))) {
      return NextResponse.json({ error: "Password is incorrect." }, { status: 400 });
    }
  }

  try {
    await prisma.post.updateMany({
      where: { authorName: account.name },
      data: { authorName: "Deleted user", authorImg: null },
    });
    await prisma.comment.updateMany({
      where: { commenterName: account.name },
      data: { commenterName: "Deleted user" },
    });
  } catch {
    return NextResponse.json({ error: "Could not anonymise your content. Nothing was deleted." }, { status: 500 });
  }
  if (account.kind === "user") {
    await User.deleteOne({ email: account.email });
  } else {
    await prisma.admin.delete({ where: { email: account.email } });
  }
  return NextResponse.json({ ok: true });
}
