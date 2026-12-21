import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { options } from "@/app/api/auth/[...nextauth]/options";

/**
 * Sign-in / register / admin pages are pointless for someone who is already signed in,
 * so send them to their dashboard. Guests are allowed through: they may want to upgrade.
 */
export async function redirectIfSignedIn(to = "/blogs") {
  let session: any = null;
  try {
    session = await getServerSession(options);
  } catch {
    session = null;
  }
  if (session?.user && !session.user.isGuest) redirect(to);
}
