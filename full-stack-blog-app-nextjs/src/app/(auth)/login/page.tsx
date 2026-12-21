"use client";
import React, { useState } from "react";
import Link from "next/link";
import axios from "axios";
import { useSearchParams, redirect } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import AuthShell from "@/app/components/AuthShell";
import GuestButton from "../GuestButton";
export default function Login() {
  const params = useSearchParams();
  const { data: status }: any = useSession(); // Use the useSession hook
  const [cridentials, setCridentials] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [loadingGithub, setLoadingGithub] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingFaceBook, setLoadingFaceBook] = useState(false);
  const [errors, setErrors] = useState<any>([]);

  const submitForm = async () => {
    setLoading(true);
    await axios
      .post("/api/auth/login", cridentials)
      .then((res: any) => {
        setLoading(false);
        const response = res.data;
        if (response.status == 200) {
          signIn("credentials", {
            email: cridentials.email,
            password: cridentials.password,
            callbackUrl: "/", // where to land when logged in.
            redirect: true,
          });
        } else if (response?.status == 404) {
          if (response.message) {
            setErrors(response);
          } else {
            const { errors } = response;
            setErrors(errors);
          }
        } else {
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
  const GithubSignin = () => {
    setLoadingGithub(true);
    signIn("github", {
      callbackUrl: "/",
      redirect: true,
    })
      .then(() => {
        setLoadingGithub(false);
      })
      .catch(() => {
        setLoadingGithub(false);
      });
  };
  const GoogleSignin = () => {
    setLoadingGoogle(true);
    signIn("google", {
      callbackUrl: "/",
      redirect: true,
    })
      .then(() => {
        setLoadingGoogle(false);
      })
      .catch(() => {
        setLoadingGoogle(false);
      });
  };
  const FacebookSignin = () => {
    setLoadingFaceBook(true);
    signIn("facebook", {
      callbackUrl: "/",
      redirect: true,
    })
      .then(() => {
        setLoadingFaceBook(false);
      })
      .catch(() => {
        setLoadingFaceBook(false);
      });
  };
  const fieldErr = (field: string) =>
    errors.length >= 2 && !errors.message
      ? errors.filter((obj: any) => obj.field == field).map((obj: any) => obj.message)
      : "";
  if (status === "authenticated") {
    return redirect("/");
  }
  return (
    <AuthShell
      title="Sign in"
      subtitle={
        params.get("message") ? (
          <p
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 font-medium text-emerald-800"
          >
            {params.get("message")}
          </p>
        ) : (
          <>
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Create a free account
            </Link>
            <br />
            Are you a blogger?{" "}
            <Link
              href="/admin"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Login as Administrator
            </Link>
          </>
        )
      }
    >
      <form action="#" method="POST" onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="label">
            Email address
          </label>
          <input
            id="login-email"
            className="input h-11 text-base sm:text-sm"
            type="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            placeholder="Email"
            onChange={(e) =>
              setCridentials({
                ...cridentials,
                email: e.target.value,
              })
            }
          ></input>
          <span className="field-error" role="alert">
            {errors.length >= 2 && !errors.message
              ? errors
                  .filter((obj: any) => obj.field == "email")
                  .map((obj: any) => obj.message)
              : errors.message}
          </span>
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="label">
              Password
            </label>
            <a
              href="#"
              className="mb-1.5 inline-flex min-h-[28px] items-center text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </a>
          </div>
          <input
            id="login-password"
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
          <span className="field-error" role="alert">
            {fieldErr("password")}
          </span>
        </div>
        <button
          disabled={loading ? true : false}
          onClick={submitForm}
          type="button"
          className="btn btn-primary h-11 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
        >
          {loading ? (
            <>
              <span className="spinner" aria-hidden /> Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-muted-foreground" role="separator">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="space-y-2.5">
            <button
              type="button"
              className="btn btn-secondary h-11 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              onClick={GithubSignin}
              disabled={loadingGithub}
            >
              {loadingGithub? (
                <span className="spinner" aria-hidden />
              ) : (
                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12,2.2467A10.00042,10.00042,0,0,0,8.83752,21.73419c.5.08752.6875-.21247.6875-.475,0-.23749-.01251-1.025-.01251-1.86249C7,19.85919,6.35,18.78423,6.15,18.22173A3.636,3.636,0,0,0,5.125,16.8092c-.35-.1875-.85-.65-.01251-.66248A2.00117,2.00117,0,0,1,6.65,17.17169a2.13742,2.13742,0,0,0,2.91248.825A2.10376,2.10376,0,0,1,10.2,16.65923c-2.225-.25-4.55-1.11254-4.55-4.9375a3.89187,3.89187,0,0,1,1.025-2.6875,3.59373,3.59373,0,0,1,.1-2.65s.83747-.26251,2.75,1.025a9.42747,9.42747,0,0,1,5,0c1.91248-1.3,2.75-1.025,2.75-1.025a3.59323,3.59323,0,0,1,.1,2.65,3.869,3.869,0,0,1,1.025,2.6875c0,3.83747-2.33752,4.6875-4.5625,4.9375a2.36814,2.36814,0,0,1,.675,1.85c0,1.33752-.01251,2.41248-.01251,2.75,0,.26251.1875.575.6875.475A10.0053,10.0053,0,0,0,12,2.2467Z"></path></svg>
              )}
              {loadingGithub? "Redirecting…" : "Continue with GitHub"}
            </button>
            <button
              type="button"
              className="btn btn-secondary h-11 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              onClick={GoogleSignin}
              disabled={loadingGoogle}
            >
              {loadingGoogle? (
                <span className="spinner" aria-hidden />
              ) : (
                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 7v2.4h3.97c-.16 1.03-1.2 3.02-3.97 3.02-2.39 0-4.34-1.98-4.34-4.42S5.61 3.58 8 3.58c1.36 0 2.27.58 2.79 1.08l1.9-1.83C11.47 1.69 9.89 1 8 1 4.13 1 1 4.13 1 8s3.13 7 7 7c4.04 0 6.72-2.84 6.72-6.84 0-.46-.05-.81-.11-1.16H8z"></path></svg>
              )}
              {loadingGoogle? "Redirecting…" : "Continue with Google"}
            </button>
            <button
              type="button"
              className="btn btn-secondary h-11 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              onClick={FacebookSignin}
              disabled={loadingFaceBook}
            >
              {loadingFaceBook? (
                <span className="spinner" aria-hidden />
              ) : (
                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M30.996 16.091c-0.001-8.281-6.714-14.994-14.996-14.994s-14.996 6.714-14.996 14.996c0 7.455 5.44 13.639 12.566 14.8l0.086 0.012v-10.478h-3.808v-4.336h3.808v-3.302c-0.019-0.167-0.029-0.361-0.029-0.557 0-2.923 2.37-5.293 5.293-5.293 0.141 0 0.281 0.006 0.42 0.016l-0.018-0.001c1.199 0.017 2.359 0.123 3.491 0.312l-0.134-0.019v3.69h-1.892c-0.086-0.012-0.185-0.019-0.285-0.019-1.197 0-2.168 0.97-2.168 2.168 0 0.068 0.003 0.135 0.009 0.202l-0.001-0.009v2.812h4.159l-0.665 4.336h-3.494v10.478c7.213-1.174 12.653-7.359 12.654-14.814v-0z"></path></svg>
              )}
              {loadingFaceBook? "Redirecting…" : "Continue with Facebook"}
            </button>
      </div>
      <GuestButton />
    </AuthShell>
  );
}
