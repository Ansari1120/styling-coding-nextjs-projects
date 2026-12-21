import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getAccount } from "@/lib/account";
import { User } from "@/model/userModel";
import prisma from "@/lib/prismaClient";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const r = await getAccount();
  if ("error" in r) return NextResponse.json({ error: r.error }, { status: r.status });
  const { account } = r;
  if (!account.hasPassword) {
    return NextResponse.json(
      { error: "This account signs in with a social provider, so it has no password here." },
      { status: 400 }
    );
  }
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const current = String(body.current ?? "");
  const next = String(body.next ?? "");
  if (next.length < 8 || next.length > 72) {
    return NextResponse.json({ error: "New password must be 8 to 72 characters." }, { status: 400 });
  }
  if (next === current) {
    return NextResponse.json({ error: "New password must be different." }, { status: 400 });
  }

  let hash: string | undefined;
  if (account.kind === "user") {
    const u: any = await User.findOne({ email: account.email });
    hash = u?.password;
  } else {
    const a = await prisma.admin.findUnique({ where: { email: account.email } });
    hash = a?.hashedPassword ?? undefined;
  }
  if (!hash || !(await bcrypt.compare(current, hash))) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
  }
  const hashed = await bcrypt.hash(next, 10);
  if (account.kind === "user") {
    await User.updateOne({ email: account.email }, { $set: { password: hashed } });
  } else {
    await prisma.admin.update({ where: { email: account.email }, data: { hashedPassword: hashed } });
  }
  return NextResponse.json({ ok: true });
}
