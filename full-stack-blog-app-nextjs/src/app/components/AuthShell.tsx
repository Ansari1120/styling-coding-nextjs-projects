import React from "react";
import Image from "next/image";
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
    <main className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-2">
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 font-semibold tracking-tight">
            <Image
              src={BlogLogo}
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 rounded-md"
            />
            Blogista
          </div>
          <h1 className="text-3xl font-semibold">{title}</h1>
          {subtitle && (
            <div className="mt-2 text-sm text-muted-foreground">{subtitle}</div>
          )}
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <aside
        aria-hidden
        className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-zinc-900 lg:block"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_55%)]" />
        <div className="relative flex h-full flex-col justify-end p-12 text-white">
          <p className="max-w-md text-3xl font-semibold leading-snug">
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
