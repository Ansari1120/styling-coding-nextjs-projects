"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

/** "Continue as guest": no account needed to shop and check out. */
export default function GuestButton({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const go = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/guest", { method: "POST" });
      if (!res.ok) throw new Error();
      toast.success("You're shopping as a guest");
      router.push("/allProducts");
    } catch {
      toast.error("Could not start guest session. Please try again.");
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={go}
      disabled={busy}
      className={`w-full rounded-full border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-900 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 disabled:opacity-60 ${className}`}
    >
      {busy ? "Starting…" : "Continue as guest"}
    </button>
  );
}
