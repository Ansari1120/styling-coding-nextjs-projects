"use client";
import React, { useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function SignOutButton() {
  const [loading, setLoading] = useState(false);
  const SignOut = () => {
    setLoading(true);
    signOut({ callbackUrl: "/login", redirect: true })
      .then(() => {
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  };
  return (
    <button
      type="button"
      onClick={() => SignOut()}
      disabled={loading}
      className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
    >
      {loading ? (
        <>
          <span className="spinner" aria-hidden />
          Signing out…
        </>
      ) : (
        <>
          <LogOut size={16} aria-hidden />
          Sign out
        </>
      )}
    </button>
  );
}
