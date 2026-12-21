"use client";
import Link from "next/link";
import { SignedOut } from "@clerk/nextjs";

/** Shown to signed-out shoppers: they can check out, and signing in keeps their cart. */
export default function GuestNotice() {
  return (
    <SignedOut>
      <div
        role="note"
        className="mb-6 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900"
      >
        You&apos;re shopping as a guest. You can check out without an account and your receipt
        will be emailed to you.{" "}
        <Link href="/sign-in" className="font-semibold underline">
          Sign in
        </Link>{" "}
        or{" "}
        <Link href="/sign-up" className="font-semibold underline">
          create an account
        </Link>{" "}
        to keep your orders together. Your cart will come with you.
      </div>
    </SignedOut>
  );
}
