"use client";
import React, { useState } from "react";
import { signIn } from "next-auth/react";

export default function GuestButton() {
  const [loading, setLoading] = useState(false);
  const onClick = () => {
    setLoading(true);
    signIn("guest", { callbackUrl: "/public_blogs", redirect: true }).catch(
      () => setLoading(false)
    );
  };
  return (
    <div>
      <div
        className="my-5 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-muted-foreground"
        role="separator"
      >
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        className="btn btn-ghost h-11 w-full border border-dashed border-zinc-300 text-foreground"
      >
        {loading ? (
          <>
            <span className="spinner" aria-hidden /> Entering as guest…
          </>
        ) : (
          "Continue as guest"
        )}
      </button>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Browse and read freely. Sign up to write, comment and like.
      </p>
    </div>
  );
}
