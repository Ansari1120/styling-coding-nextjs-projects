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
    <section className="mx-auto max-w-xl px-2 py-16 text-center sm:py-24">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600" aria-hidden="true">
        ✓
      </div>
      <h1 className="text-2xl font-bold sm:text-3xl">Thank you for your order!</h1>
      <p className="mt-4 text-gray-600">
        Your payment was successful. A receipt is on its way to the email you entered at checkout, and we will let you know when your order ships.
      </p>
      {sessionId && (
        <p className="mt-4 text-xs text-gray-500 break-all">Reference: {sessionId}</p>
      )}
      <Link href="/allProducts" className="mt-8 inline-block rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2">
        Continue shopping
      </Link>
    </section>
  );
}
