import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs";
import { startGuestSession } from "@/lib/cartOwner";

export const dynamic = "force-dynamic";

/** "Continue as guest": start an anonymous shopping session (httpOnly cookie, 30 days). */
export async function POST() {
  const { userId } = auth();
  if (userId) return NextResponse.json({ guest: false, message: "Already signed in" });
  startGuestSession();
  return NextResponse.json({ guest: true });
}
