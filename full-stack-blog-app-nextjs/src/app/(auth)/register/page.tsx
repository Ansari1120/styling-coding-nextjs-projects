"use client";
import React, { useState } from "react";
import Link from "next/link";
import axios from "axios";
import { useRouter, redirect } from "next/navigation";
import { toast } from "react-hot-toast";
import { useSession } from "next-auth/react";
import AuthShell from "@/app/components/AuthShell";
import GuestButton from "../GuestButton";

export default function Register() {
  const router = useRouter();
  const { data: status }: any = useSession(); // Use the useSession hook
  const [cridentials, setCridentials] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState([]);
  const submitForm = () => {
    setLoading(true);
    if (cridentials.email.includes("admin")) {
      setLoading(false);
      return toast(
        "You Cannot Add keyword admin in Your Email.\n\nKindly Use Another Keyword ⚠",
        {
          duration: 6000,
        }
      );
    }
    axios
      .post("/api/auth/register", cridentials)
      .then((res: any) => {
        setLoading(false);
        const response = res.data;
        if (response.status == 200) {
          router.push(`/login?message=${response.msg}`);
        } else if (response?.status == 400) {
          const { errors } = response;
          setErrors(errors);
        }
      })
      .catch(() => {
        setLoading(false);
      });
  };
  const EnterKeyPress = (e: any) => {
    if (e.key === "Enter" && e.keyCode === 13) {
      e.preventDefault();
      submitForm();
    }
  };
  if (status === "authenticated") {
    return redirect("/");
  }
  return (
    <AuthShell
      title="Create your account"
      subtitle={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Go to Login
          </Link>
        </>
      }
    >
      <form action="#" method="POST" onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <div>
          <label htmlFor="reg-name" className="label">
            User Name
          </label>
          <input
            id="reg-name"
            className="input h-11 text-base sm:text-sm"
            type="text"
            placeholder="User Name"
            autoComplete="username"
            onChange={(e) =>
              setCridentials({
                ...cridentials,
                name: e.target.value,
              })
            }
          ></input>
          <span className="field-error" role="alert">
            {errors
              ? errors
                  .filter((obj: any) => obj.field == "name")
                  .map((obj: any) => obj.message)
              : ""}
          </span>
        </div>
        <div>
          <label htmlFor="reg-email" className="label">
            Email address
          </label>
          <input
            id="reg-email"
            className="input h-11 text-base sm:text-sm"
            type="email"
            placeholder="Email"
            autoComplete="email"
            onChange={(e) =>
              setCridentials({
                ...cridentials,
                email: e.target.value,
              })
            }
          ></input>
          <span className="field-error" role="alert">
            {errors
              ? errors
                  .filter((obj: any) => obj.field == "email")
                  .map((obj: any) => obj.message)
              : ""}
          </span>
        </div>
        <div>
          <label htmlFor="reg-password" className="label">
            Password
          </label>
          <input
            id="reg-password"
            className="input h-11 text-base sm:text-sm"
            type="password"
            placeholder="Password"
            autoComplete="new-password"
            onChange={(e) =>
              setCridentials({
                ...cridentials,
                password: e.target.value,
              })
            }
          ></input>
          <span className="field-error" role="alert">
            {errors
              ? errors
                  .filter((obj: any) => obj.field == "password")
                  .map((obj: any) => obj.message)
              : ""}
          </span>
        </div>
        <div>
          <label htmlFor="reg-confirm" className="label">
            Confirm Password
          </label>
          <input
            id="reg-confirm"
            className="input h-11 text-base sm:text-sm"
            type="password"
            placeholder="Confirm Password"
            autoComplete="new-password"
            onKeyDown={EnterKeyPress}
            onChange={(e) =>
              setCridentials({
                ...cridentials,
                password_confirmation: e.target.value,
              })
            }
          ></input>
        </div>
        <button
          disabled={loading ? true : false}
          onClick={submitForm}
          type="button"
          className="btn btn-primary h-11 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
        >
          {loading ? (
            <>
              <span className="spinner" aria-hidden /> Creating account…
            </>
          ) : (
            "Register"
          )}
        </button>
      </form>
      <GuestButton />
    </AuthShell>
  );
}
