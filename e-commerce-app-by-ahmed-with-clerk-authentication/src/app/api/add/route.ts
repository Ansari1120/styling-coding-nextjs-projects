import { cartTable, db } from "@/lib/drizzle";
import { NextResponse, NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { getCartOwner } from "@/lib/cartOwner";

export const dynamic = "force-dynamic";

const unauthorized = () => NextResponse.json({ message: "Unauthorized" }, { status: 401 });

export const GET = async () => {
  const owner = await getCartOwner(false);
  if (!owner) return NextResponse.json({ res: [], guest: true }); // new guest: empty cart
  try {
    const res = await db.select().from(cartTable).where(eq(cartTable.user_id, owner.id));
    return NextResponse.json({ res });
  } catch (error) {
    console.log("error fetching cart");
    return NextResponse.json({ message: "something went wrong" });
  }
};

export const POST = async (request: Request) => {
  const owner = await getCartOwner(true);
  if (!owner) return unauthorized();
  const req = await request.json();
  try {
    let res = await db
      .insert(cartTable)
      .values({
        product_id: req.product_id,
        quantity: req.quantity,
        user_id: owner.id,
        size: req.size,
        price: req.price,
        type: req.type,
        category: req.category,
        productname: req.productname,
      })
      .returning();
    return NextResponse.json({ res });
  } catch (error) {
    console.log("something went wrong while posting data");
    return NextResponse.json({
      message: "something went while posting data ",
      error,
    });
  }
};

export async function PUT(req: NextRequest) {
  const owner = await getCartOwner(false);
  if (!owner) return unauthorized();
  const request = await req.json();
  // Never let the client choose who owns the row or which row id is touched.
  const { user_id: _ignored, id: _id, ...changes } = request;
  try {
    let response = await db
      .update(cartTable)
      .set(changes)
      .where(and(eq(cartTable.product_id, request.product_id), eq(cartTable.user_id, owner.id)))
      .returning();
    return NextResponse.json({ response });
  } catch (error) {
    return NextResponse.json({ error });
  }
}

export async function DELETE(req: NextRequest) {
  const owner = await getCartOwner(false);
  if (!owner) return unauthorized();
  const url = req.nextUrl.searchParams;
  try {
    if (url.has("product_id")) {
      let response = await db
        .delete(cartTable)
        .where(and(eq(cartTable.product_id, url.get("product_id") as string), eq(cartTable.user_id, owner.id)))
        .returning();
      return NextResponse.json({ response });
    }
    return NextResponse.json({ message: "product_id required" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error });
  }
}
