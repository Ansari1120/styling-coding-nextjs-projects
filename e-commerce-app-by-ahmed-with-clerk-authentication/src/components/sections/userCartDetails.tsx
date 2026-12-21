"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { RootState } from "@/app/store/store";
import type { AppDispatch } from "@/app/store/store";
import type { CartRow } from "@/app/store/slice/cartSlice";
import { client } from "@/lib/sanityClient";
import { refreshCart, removeLine, setLineQuantity } from "@/lib/cartClient";
import { MAX_QTY, effectivePrice, money, sizeLabel } from "@/lib/shop";
import QuantityStepper from "../ui/QuantityStepper";
import { CartSkeleton, LoadingRegion } from "../ui/skeleton";
import OrderSummary from "./allShoppingDetails";

type Meta = { id: string; price: number; salePrice?: number | null; stock?: number | null; image?: string | null };

export type CartLine = {
  row: CartRow;
  unit: number;
  total: number;
  image?: string | null;
  max: number;
  /** product no longer exists in the catalogue */
  unavailable: boolean;
  lowStock: boolean;
};

const UserCartDetails = () => {
  const dispatch = useDispatch<AppDispatch>();
  const rows = useSelector((s: RootState) => s.cart.anItem);
  const loaded = useSelector((s: RootState) => s.cart.loaded);
  const [meta, setMeta] = useState<Record<string, Meta> | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setFailed(false);
    if (!(await refreshCart(dispatch))) setFailed(true);
  }, [dispatch]);

  // Proper refetch on mount (replaces the old reload hack).
  useEffect(() => {
    load();
  }, [load]);

  const ids = useMemo(() => Array.from(new Set(rows.map((r) => r.product_id))).sort().join(","), [rows]);
  useEffect(() => {
    if (!ids) {
      setMeta({});
      return;
    }
    let live = true;
    client
      .fetch(
        `*[_type=='product' && id in $ids]{id, price, salePrice, stock, 'image': image.asset->url}`,
        { ids: ids.split(",") }
      )
      .then((list: Meta[]) => live && setMeta(Object.fromEntries(list.map((m) => [m.id, m]))))
      .catch(() => live && setMeta((m) => m ?? {}));
    return () => {
      live = false;
    };
  }, [ids]);

  const metaReady = meta !== null;
  const lines: CartLine[] = rows.map((row) => {
    const m = meta?.[row.product_id];
    const unit = m ? effectivePrice(m) : row.quantity ? row.price / row.quantity : row.price;
    const cap = typeof m?.stock === "number" ? Math.max(1, Math.min(MAX_QTY, m.stock)) : MAX_QTY;
    return {
      row,
      unit,
      total: unit * row.quantity,
      image: m?.image,
      max: cap,
      unavailable: metaReady && meta !== null && Object.keys(meta).length > 0 && !m,
      lowStock: typeof m?.stock === "number" && row.quantity > m.stock,
    };
  });

  const changeQty = async (l: CartLine, qty: number) => {
    setBusy(l.row.product_id);
    const ok = await setLineQuantity(dispatch, rows, l.row, qty, l.unit);
    setBusy(null);
    if (!ok) toast.error("Couldn't update quantity. Please try again.");
  };

  const remove = async (l: CartLine) => {
    setBusy(l.row.product_id);
    const ok = await removeLine(dispatch, rows, l.row);
    setBusy(null);
    if (ok) toast.success(`Removed ${l.row.productname}`, { id: `rm-${l.row.product_id}` });
    else toast.error("Couldn't remove the item. Please try again.");
  };

  if (failed && !loaded) {
    return (
      <div role="alert" className="rounded-2xl border border-gray-200 p-10 text-center">
        <p className="font-semibold">We couldn&apos;t load your cart.</p>
        <button
          onClick={load}
          className="mt-4 rounded-full bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!loaded || (rows.length > 0 && !metaReady)) {
    return (
      <LoadingRegion label="Loading your cart…">
        <CartSkeleton />
      </LoadingRegion>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 px-6 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-bold">Your cart is empty</h2>
        <p className="mt-1 text-gray-600">Find something you like and it will show up here.</p>
        <Link
          href="/allProducts"
          className="mt-6 inline-flex rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
        >
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
      <ul className="space-y-4" aria-label="Items in your cart">
        {lines.map((l) => {
          const pending = busy === l.row.product_id;
          return (
            <li
              key={l.row.product_id}
              aria-busy={pending}
              className={`flex gap-4 rounded-2xl border border-gray-200 p-3 transition sm:p-4 ${pending ? "opacity-60" : ""}`}
            >
              <Link
                href={`/allProducts/${l.row.product_id}`}
                className="relative h-32 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 sm:h-40 sm:w-32"
              >
                {l.image && (
                  <Image
                    src={l.image}
                    alt={l.row.productname}
                    fill
                    sizes="128px"
                    className="object-cover object-top"
                  />
                )}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/allProducts/${l.row.product_id}`}
                      className="line-clamp-2 font-semibold text-gray-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
                    >
                      {l.row.productname}
                    </Link>
                    <p className="mt-0.5 text-sm capitalize text-gray-500">
                      {[l.row.type, l.row.size ? `Size ${sizeLabel(l.row.size)}` : ""].filter(Boolean).join(" · ")}
                    </p>
                    <p className="mt-0.5 text-sm text-gray-600">{money(l.unit)} each</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(l)}
                    disabled={pending}
                    aria-label={`Remove ${l.row.productname} from cart`}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 disabled:opacity-50"
                  >
                    <Trash2 className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
                {l.unavailable && (
                  <p role="alert" className="mt-2 text-sm font-medium text-red-600">
                    No longer available. Please remove it to check out.
                  </p>
                )}
                {l.lowStock && !l.unavailable && (
                  <p className="mt-2 text-sm font-medium text-amber-800">
                    Only {l.max} in stock. Reduce the quantity to check out.
                  </p>
                )}
                <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                  <QuantityStepper
                    value={l.row.quantity}
                    max={l.max}
                    disabled={pending}
                    label={`Quantity of ${l.row.productname}`}
                    onChange={(q) => changeQty(l, q)}
                  />
                  <p className="text-lg font-bold tabular-nums">{money(l.total)}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <OrderSummary lines={lines} disabled={busy !== null} />
    </div>
  );
};

export default UserCartDetails;
