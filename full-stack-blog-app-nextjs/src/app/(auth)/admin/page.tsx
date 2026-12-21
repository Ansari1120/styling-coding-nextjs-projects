"use client";
import React, { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { redirect } from "next/navigation";
import { useSession } from "next-auth/react";
import AuthShell from "@/app/components/AuthShell";

export default function Admin() {
  const { data: status }: any = useSession(); // Use the useSession hook
  const [cridentials, setCridentials] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const onSubmit = () => {
    setLoading(true);
    signIn("credentials", {
      ...cridentials,
      redirect: true,
      callbackUrl: "/blogs",
    })
      .then(() => {
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  };
  const EnterKeyPress = (e: any) => {
    if (e.key === "Enter" && e.keyCode === 13) {
      e.preventDefault();
      onSubmit();
    }
  };
  if (status === "authenticated") {
    return redirect("/");
  }
  return (
    <AuthShell title="Administrator" subtitle={
        <>
          Sign in to manage posts. Not an administrator?{" "}
          <Link
            href="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Back to login
          </Link>
        </>
      }>
      <form action="#" method="POST" onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <div>
          <label htmlFor="admin-email" className="label">
            Email address
          </label>
          <input
            id="admin-email"
            className="input h-11 text-base sm:text-sm"
            type="email"
            autoComplete="email"
            placeholder="Email"
            onChange={(e) =>
              setCridentials({
                ...cridentials,
                email: e.target.value,
              })
            }
          ></input>
        </div>
        <div>
          <label htmlFor="admin-password" className="label">
            Password
          </label>
          <input
            id="admin-password"
            className="input h-11 text-base sm:text-sm"
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            onKeyDown={EnterKeyPress}
            onChange={(e) =>
              setCridentials({
                ...cridentials,
                password: e.target.value,
              })
            }
          ></input>
        </div>
        <button
          disabled={loading ? true : false}
          onClick={onSubmit}
          type="button"
          className="btn btn-primary h-11 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
        >
          {loading ? (
            <>
              <span className="spinner" aria-hidden /> Signing in…
            </>
          ) : (
            "Login"
          )}
        </button>
      </form>
    </AuthShell>
  );
}
