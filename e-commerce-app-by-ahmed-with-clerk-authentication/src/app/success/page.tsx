"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSearchParams } from "next/navigation";
import { cartActions } from "@/app/store/slice/cartSlice";

export default function SuccessPage() {
  const dispatch = useDispatch();
  const params = useSearchParams();
  const sessionId = params.get("session_id");

  useEffect(() => {
    dispatch(cartActions.clearCart());
  }, [dispatch]);

  return (
    <section className="mx-auto max-w-xl py-24 text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600" aria-hidden>
        ✓
      </div>
      <h1 className="text-3xl font-bold">Thank you for your order!</h1>
      <p className="mt-4 text-gray-600">
        Your payment was successful. A receipt is on its way to your email, and we will let you know when your order ships.
      </p>
      {sessionId && (
        <p className="mt-4 text-xs text-gray-400 break-all">Reference: {sessionId}</p>
      )}
      <Link href="/allProducts" className="mt-8 inline-block rounded bg-black px-6 py-3 text-white hover:bg-gray-800">
        Continue shopping
      </Link>
    </section>
  );
}
