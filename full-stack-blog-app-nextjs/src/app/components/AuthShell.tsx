import React from "react";
import Image from "next/image";
import Link from "next/link";
import BlogLogo from "../../../public/blog.png";

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-dvh min-h-screen grid-cols-1 bg-zinc-50 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:bg-white">
      <div className="relative flex items-center justify-center overflow-hidden px-4 py-8 sm:px-8 sm:py-12">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_50%_-10%,rgba(99,102,241,0.10),transparent_70%)] lg:hidden"
        />
        <div className="relative w-full max-w-md">
          <Link
            href="/"
            className="mb-6 inline-flex min-h-[44px] items-center gap-2.5 rounded-md text-lg font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <Image
              src={BlogLogo}
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 rounded-lg"
            />
            Blogista
          </Link>
          <div className="rounded-2xl border bg-white p-5 shadow-sm min-[400px]:p-6 sm:p-8 lg:border-0 lg:p-0 lg:shadow-none">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {title}
            </h1>
            {subtitle && (
              <div className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {subtitle}
              </div>
            )}
            <div className="mt-6 sm:mt-8">{children}</div>
          </div>
          <p className="mt-6 text-center text-xs text-muted-foreground lg:text-left">
            © {new Date().getFullYear()} Blogista
          </p>
        </div>
      </div>
      <aside
        aria-hidden
        className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-zinc-900 lg:block"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_55%)]" />
        <div className="relative flex h-full flex-col justify-end p-12 text-white xl:p-16">
          <p className="max-w-md text-3xl font-semibold leading-snug xl:text-4xl">
            Write, publish and share — without the noise.
          </p>
          <p className="mt-3 max-w-md text-sm text-indigo-100">
            A fast, focused blogging space for ideas worth reading.
          </p>
        </div>
      </aside>
    </main>
  );
}
