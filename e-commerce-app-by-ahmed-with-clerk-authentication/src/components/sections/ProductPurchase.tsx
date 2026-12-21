"use client";
import { useRef, useState } from "react";
import { Lock } from "lucide-react";
import AddToCart from "./AddToCart";
import Sizes from "./Sizes";
import WishlistButton from "./WishlistButton";
import QuantityStepper from "../ui/QuantityStepper";
import { MAX_QTY, effectivePrice, money } from "@/lib/shop";

/** Size + quantity + add-to-cart for the product page (state lives here, per page view). */
export default function ProductPurchase({ product }: { product: any }) {
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const sizeRef = useRef<HTMLDivElement>(null);

  const max = typeof product.stock === "number" ? Math.max(1, Math.min(MAX_QTY, product.stock)) : MAX_QTY;
  const unit = effectivePrice(product);

  const needSize = () => {
    setError("Please choose a size");
    setShake(true);
    setTimeout(() => setShake(false), 500);
    const el = sizeRef.current;
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    el?.focus({ preventScroll: true });
  };

  return (
    <>
      <div className="mt-8">
        <h2 id="size-label" className="text-sm font-semibold uppercase tracking-wide text-gray-900">
          Select size{size ? "" : <span className="ml-1 font-normal normal-case text-gray-500">(required)</span>}
        </h2>
        <div className={shake ? "animate-shake" : ""}>
          <Sizes
            ref={sizeRef}
            value={size}
            error={error}
            onChange={(s) => {
              setSize(s);
              setError("");
            }}
          />
        </div>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-900">Quantity</h2>
        <QuantityStepper value={qty} onChange={setQty} min={1} max={max} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <AddToCart item={product} size={size} quantity={qty} onNeedSize={needSize} />
        <WishlistButton item={product} withLabel className="h-12 border border-gray-300 !bg-white" />
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-sm text-gray-600">
        <Lock className="h-4 w-4" aria-hidden="true" /> Secure payment by Stripe
      </p>

      {/* Mobile: price + add to cart always within reach (right padding clears the assistant button). */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-gray-200 bg-white/95 px-4 py-3 pr-20 backdrop-blur lg:hidden">
        <div className="min-w-0">
          <p className="text-xs text-gray-500">Price</p>
          <p className="text-lg font-bold leading-tight text-gray-900">{money(unit)}</p>
        </div>
        <AddToCart item={product} size={size} quantity={qty} onNeedSize={needSize} variant="bar" />
      </div>
    </>
  );
}
