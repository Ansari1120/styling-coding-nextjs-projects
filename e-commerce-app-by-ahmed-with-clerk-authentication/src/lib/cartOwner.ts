import { auth } from "@clerk/nextjs";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { and, eq } from "drizzle-orm";

export const GUEST_COOKIE = "dm_guest";
const GUEST_RE = /^guest_[a-f0-9-]{36}$/;
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type CartOwner = { id: string; isGuest: boolean };

function setGuestCookie(id: string) {
  cookies().set(GUEST_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

/**
 * Who owns the cart for this request?
 *  - signed-in shopper  -> their Clerk user id
 *  - anonymous guest    -> a random id kept in an httpOnly cookie
 * Returns null for a guest with no cookie yet, unless `create` is true.
 * Only call with create=true from route handlers (cookies can be set there).
 *
 * A guest id is an unguessable random UUID that only lives in the shopper's own
 * httpOnly cookie, so one guest can never read or change another guest's cart.
 */
export async function getCartOwner(create = false): Promise<CartOwner | null> {
  const { userId } = auth();
  if (userId) {
    await mergeGuestCart(userId);
    return { id: userId, isGuest: false };
  }
  const existing = cookies().get(GUEST_COOKIE)?.value;
  if (existing && GUEST_RE.test(existing)) return { id: existing, isGuest: true };
  if (!create) return null;
  const id = `guest_${randomUUID()}`;
  setGuestCookie(id);
  return { id, isGuest: true };
}

/** Start (or reuse) a guest session explicitly, e.g. from "Continue as guest". */
export function startGuestSession(): CartOwner {
  const existing = cookies().get(GUEST_COOKIE)?.value;
  if (existing && GUEST_RE.test(existing)) return { id: existing, isGuest: true };
  const id = `guest_${randomUUID()}`;
  setGuestCookie(id);
  return { id, isGuest: true };
}

/**
 * When a guest signs in, move whatever is in their guest cart into their account
 * cart (summing quantities for products they already had) and retire the guest id.
 */
export async function mergeGuestCart(userId: string) {
  const guestId = cookies().get(GUEST_COOKIE)?.value;
  if (!guestId || !GUEST_RE.test(guestId)) return;
  try {
    const { cartTable, db } = await import("@/lib/drizzle");
    const guestRows = await db.select().from(cartTable).where(eq(cartTable.user_id, guestId));
    for (const row of guestRows) {
      const [mine] = await db
        .select()
        .from(cartTable)
        .where(and(eq(cartTable.user_id, userId), eq(cartTable.product_id, row.product_id)));
      if (mine) {
        await db
          .update(cartTable)
          .set({ quantity: mine.quantity + row.quantity, price: mine.price + row.price })
          .where(eq(cartTable.id, mine.id));
        await db.delete(cartTable).where(eq(cartTable.id, row.id));
      } else {
        await db.update(cartTable).set({ user_id: userId }).where(eq(cartTable.id, row.id));
      }
    }
    cookies().delete(GUEST_COOKIE);
  } catch (e) {
    console.log("guest cart merge failed", (e as Error).message);
  }
}
