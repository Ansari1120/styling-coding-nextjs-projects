import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-3">The page you are looking for does not exist.</p>
      <p className="mt-6"><Link href="/blog" className="underline">Browse the blog</Link></p>
    </main>
  );
}
