import { getServerSession } from "next-auth";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { connect } from "@/lib/mongo.config";
import { User } from "@/model/userModel";
import prisma from "@/lib/prismaClient";

export type Account = {
  kind: "user" | "admin";
  id: string;
  name: string;
  email: string;
  image: string;
  hasPassword: boolean;
};

/** The signed-in, non-guest account from the session (never trusts client-sent ids). */
export async function getAccount(): Promise<
  { account: Account } | { error: string; status: number }
> {
  let session: any = null;
  try {
    session = await getServerSession(options);
  } catch {
    session = null;
  }
  const email = session?.user?.email as string | undefined;
  if (!email) return { error: "Unauthorized", status: 401 };
  if (session.user.isGuest) return { error: "Guest accounts have no profile", status: 403 };

  await connect();
  const u: any = await User.findOne({ email });
  if (u) {
    return {
      account: {
        kind: "user",
        id: String(u._id),
        name: u.name ?? "",
        email: u.email,
        image: u.avtar ?? "",
        hasPassword: !!u.password,
      },
    };
  }
  const a = await prisma.admin.findUnique({ where: { email } });
  if (a) {
    return {
      account: {
        kind: "admin",
        id: a.id,
        name: a.name ?? "",
        email: a.email ?? email,
        image: a.image ?? "",
        hasPassword: !!a.hashedPassword,
      },
    };
  }
  return { error: "Account not found", status: 404 };
}
