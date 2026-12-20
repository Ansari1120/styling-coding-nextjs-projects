"use client";
import React, { useState } from "react";
import Link from "next/link";
import axios from "axios";
import { useRouter } from "next/navigation";
import AuthShell from "@/app/components/AuthShell";

export default function Register() {
  const router = useRouter();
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
      return alert("user other keywords for email !");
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
            className="input"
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
            className="input"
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
            className="input"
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
            className="input"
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
          className="btn btn-primary w-full"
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
    </AuthShell>
  );
}
