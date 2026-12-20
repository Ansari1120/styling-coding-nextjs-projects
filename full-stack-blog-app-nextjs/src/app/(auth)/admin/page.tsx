"use client";
import React, { useState } from "react";
import { signIn } from "next-auth/react";
import AuthShell from "@/app/components/AuthShell";

export default function Admin() {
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
  return (
    <AuthShell title="Administrator" subtitle="Sign in to manage posts.">
      <form action="#" method="POST" onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="admin-email" className="label">
            Email address
          </label>
          <input
            id="admin-email"
            className="input"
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
            className="input"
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
          className="btn btn-primary w-full"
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
