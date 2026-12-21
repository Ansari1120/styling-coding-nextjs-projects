"use client";
import type { AppDispatch } from "@/app/store/store";
import { cartActions, type CartRow } from "@/app/store/slice/cartSlice";

import { MAX_QTY, effectivePrice } from "@/lib/shop";

async function readRows(): Promise<CartRow[]> {
  const res = await fetch("/api/add", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load cart");
  const data = await res.json();
  if (!Array.isArray(data.res)) throw new Error("Failed to load cart");
  return [...data.res].sort((a: CartRow, b: CartRow) => a.id - b.id);
}

// All cart writes run one at a time, in click order. Without this, two quick "Add to cart"
// clicks from a new guest each reach the server before the guest cookie exists, so each
// request creates a different guest id and the cart splits in two. Reads also wait for any
// pending write, so opening the cart right after adding never shows a stale empty list.
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

async function refreshNow(dispatch: AppDispatch): Promise<boolean> {
  try {
    dispatch(cartActions.setCart(await readRows()));
    return true;
  } catch {
    return false;
  }
}

/** Reload the cart from the server into Redux (after pending changes). False when it failed. */
export async function refreshCart(dispatch: AppDispatch): Promise<boolean> {
  await queue;
  return refreshNow(dispatch);
}

async function send(method: "POST" | "PUT", body: object) {
  const res = await fetch("/api/add", { method, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  const ok = res.ok && (method === "POST" ? Array.isArray(data.res) : Array.isArray(data.response));
  if (!ok) throw new Error("Cart request failed");
}

type Addable = {
  id: string;
  name: string;
  price: number;
  salePrice?: number | null;
  type?: string;
  category?: { name: string } | null;
};

/**
 * Add a product. The table keeps one row per product per shopper, so adding it again
 * raises the quantity (capped at MAX_QTY) and keeps the most recent size.
 * Returns the resulting quantity in the cart.
 */
export function addProduct(
  dispatch: AppDispatch,
  product: Addable,
  size: string,
  quantity: number
): Promise<number> {
  return enqueue(() => addProductNow(dispatch, product, size, quantity));
}

async function addProductNow(
  dispatch: AppDispatch,
  product: Addable,
  size: string,
  quantity: number
): Promise<number> {
  const unit = effectivePrice(product);
  const rows = await readRows(); // fresh, so a second tab/device can't make us duplicate
  const existing = rows.find((r) => r.product_id === product.id);
  const qty = Math.min(MAX_QTY, (existing?.quantity ?? 0) + quantity);
  await send(existing ? "PUT" : "POST", {
    product_id: product.id,
    quantity: qty,
    size,
    price: Math.round(unit * qty),
    type: product.type ?? "",
    category: product.category?.name ?? "",
    productname: product.name,
  });
  await refreshNow(dispatch);
  return qty;
}

/** Change a line's quantity (optimistic; reloads from the server afterwards). */
export function setLineQuantity(
  dispatch: AppDispatch,
  rows: CartRow[],
  row: CartRow,
  quantity: number,
  unitPrice: number
): Promise<boolean> {
  return enqueue(() => setLineQuantityNow(dispatch, rows, row, quantity, unitPrice));
}

async function setLineQuantityNow(
  dispatch: AppDispatch,
  rows: CartRow[],
  row: CartRow,
  quantity: number,
  unitPrice: number
): Promise<boolean> {
  const qty = Math.min(MAX_QTY, Math.max(1, quantity));
  const price = Math.round(unitPrice * qty);
  dispatch(
    cartActions.setCart(
      rows.map((r) => (r.product_id === row.product_id ? { ...r, quantity: qty, price } : r))
    )
  );
  try {
    await send("PUT", {
      product_id: row.product_id,
      quantity: qty,
      size: row.size,
      price,
      type: row.type,
      category: row.category,
      productname: row.productname,
    });
    return true;
  } catch {
    return false;
  } finally {
    await refreshNow(dispatch);
  }
}

export function removeLine(dispatch: AppDispatch, rows: CartRow[], row: CartRow): Promise<boolean> {
  return enqueue(() => removeLineNow(dispatch, rows, row));
}

async function removeLineNow(dispatch: AppDispatch, rows: CartRow[], row: CartRow): Promise<boolean> {
  dispatch(cartActions.setCart(rows.filter((r) => r.product_id !== row.product_id)));
  try {
    const res = await fetch(`/api/add?product_id=${encodeURIComponent(row.product_id)}`, {
      method: "DELETE",
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    await refreshNow(dispatch);
  }
}
