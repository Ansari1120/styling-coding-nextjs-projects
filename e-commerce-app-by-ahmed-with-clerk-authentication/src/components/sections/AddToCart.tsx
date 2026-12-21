"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, Loader2, ShoppingCart } from "lucide-react";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import { Button } from "../ui/button";
import type { AppDispatch } from "@/app/store/store";
import { addProduct } from "@/lib/cartClient";
import { sizeLabel } from "@/lib/shop";

type Props = {
  item: any;
  /** Selected size code ("" = none yet). */
  size?: string;
  quantity?: number;
  /** Called when the shopper tries to add without picking a size. */
  onNeedSize?: () => void;
  /** "card": product tiles (size is required, so link to the product page instead). */
  variant?: "full" | "card" | "bar";
  className?: string;
};

const AddToCart = ({ item, size = "", quantity = 1, onNeedSize, variant = "full", className = "" }: Props) => {
  const dispatch = useDispatch<AppDispatch>();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const soldOut = typeof item?.stock === "number" && item.stock <= 0;
  if (soldOut) {
    return (
      <Button disabled className={`h-12 rounded-full px-8 text-base ${variant === "card" ? "mt-3 h-10 w-full text-sm" : ""} ${className}`}>
        Sold out
      </Button>
    );
  }

  if (variant === "card") {
    return (
      <Link
        href={`/allProducts/${item?.id}`}
        className={`mt-3 inline-flex h-10 w-full items-center justify-center rounded-full border border-gray-300 text-sm font-semibold text-gray-900 transition hover:border-gray-900 hover:bg-gray-900 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 ${className}`}
      >
        Choose size
      </Link>
    );
  }

  const add = async () => {
    if (busy) return;
    if (!size) {
      onNeedSize?.();
      return;
    }
    setBusy(true);
    try {
      const qty = await addProduct(dispatch, item, size, quantity);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
      toast.success(
        (t) => (
          <span className="flex items-center gap-3 text-sm">
            <span>
              {item.name} ({sizeLabel(size)}) · {qty} in cart
            </span>
            <Link
              href="/userCart"
              onClick={() => toast.dismiss(t.id)}
              className="font-semibold underline underline-offset-2"
            >
              View cart
            </Link>
          </span>
        ),
        { id: `cart-${item.id}`, duration: 4000 }
      );
    } catch {
      toast.error("Couldn't add to cart. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      type="button"
      onClick={add}
      disabled={busy}
      aria-live="polite"
      className={`h-12 rounded-full px-8 text-base focus-visible:ring-gray-900 ${
        variant === "bar" ? "flex-1" : "min-w-[12rem]"
      } ${done ? "bg-green-700 hover:bg-green-700" : "bg-gray-900 hover:bg-gray-700"} ${className}`}
    >
      {busy ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" /> Adding…
        </>
      ) : done ? (
        <>
          <Check className="mr-2 h-5 w-5" aria-hidden="true" /> Added
        </>
      ) : (
        <>
          <ShoppingCart className="mr-2 h-5 w-5" aria-hidden="true" /> Add to Cart
        </>
      )}
    </Button>
  );
};

export default AddToCart;
