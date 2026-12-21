import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL, excerpt, getPublicPosts } from "@/lib/site";

// Rendered on demand: these pages read request params and live DB data, so they must not be prerendered/ISR-cached.
export const dynamic = "force-dynamic";

type Props = { searchParams: { page?: string } };

function pageNum(v?: string) {
  const n = parseInt(v ?? "1", 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

export function generateMetadata({ searchParams }: Props): Metadata {
  const page = pageNum(searchParams.page);
  return {
    title: page > 1 ? `Blog – Page ${page}` : "Blog",
    description: "Read the latest articles and stories on Blogista.",
    alternates: { canonical: page > 1 ? `${SITE_URL}/blog?page=${page}` : `${SITE_URL}/blog` },
  };
}

export default async function BlogIndex({ searchParams }: Props) {
  const page = pageNum(searchParams.page);
  const { posts, totalPages } = await getPublicPosts(page);

  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold">Blog</h1>
      {posts.length === 0 ? (
        <p>No posts yet. Please check back soon.</p>
      ) : (
        <ul className="space-y-8">
          {posts.map((p) => (
            <li key={p.id}>
              <article>
                <h2 className="text-xl font-semibold">
                  <Link href={`/blog/${p.id}`} className="hover:underline">
                    {p.title || "Untitled"}
                  </Link>
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  {p.authorName ? `${p.authorName} · ` : ""}
                  <time dateTime={new Date(p.createdAt).toISOString()}>
                    {new Date(p.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                  </time>
                </p>
                <p className="mt-2">{excerpt(p.description, 200)}</p>
              </article>
            </li>
          ))}
        </ul>
      )}
      <nav aria-label="Pagination" className="mt-10 flex justify-between">
        {page > 1 ? <Link href={`/blog?page=${page - 1}`} rel="prev">← Newer</Link> : <span />}
        {page < totalPages ? <Link href={`/blog?page=${page + 1}`} rel="next">Older →</Link> : <span />}
      </nav>
    </main>
  );
}
