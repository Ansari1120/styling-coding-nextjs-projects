import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FormattedHTML from "@/app/components/FormattedHtml";
import ReaderTools from "@/app/components/ReaderTools";
import { SITE_NAME, SITE_URL, excerpt, getPostById, sanitizePostHtml } from "@/lib/site";

// Rendered on demand: these pages read request params and live DB data, so they must not be prerendered/ISR-cached.
export const dynamic = "force-dynamic";

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPostById(params.id);
  if (!post) return { title: "Post not found", robots: { index: false } };
  const title = post.title || "Untitled";
  const description = excerpt(post.description, 155);
  const url = `${SITE_URL}/blog/${post.id}`;
  const images = post.imageSrc ? [{ url: post.imageSrc }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      images,
      publishedTime: new Date(post.createdAt).toISOString(),
      modifiedTime: new Date(post.updatedAt).toISOString(),
      authors: post.authorName ? [post.authorName] : undefined,
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title,
      description,
      images: post.imageSrc ? [post.imageSrc] : undefined,
    },
  };
}

export default async function BlogPost({ params }: Props) {
  const post = await getPostById(params.id);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title || "Untitled",
    description: excerpt(post.description, 155),
    image: post.imageSrc ? [post.imageSrc] : undefined,
    datePublished: new Date(post.createdAt).toISOString(),
    dateModified: new Date(post.updatedAt).toISOString(),
    author: { "@type": "Person", name: post.authorName || SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: `${SITE_URL}/blog/${post.id}`,
  };

  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <article>
        <h1 className="text-3xl font-bold">{post.title || "Untitled"}</h1>
        <p className="mt-2 text-sm text-gray-600">
          {post.authorName ? `${post.authorName} · ` : ""}
          <time dateTime={new Date(post.createdAt).toISOString()}>
            {new Date(post.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          </time>
        </p>
        <ReaderTools html={post.description ?? ""} title={post.title || undefined} />
        <div className="mt-6 text-lg leading-relaxed">
          <FormattedHTML content={sanitizePostHtml(post.description)} />
        </div>
      </article>
      <p className="mt-10">
        <Link href="/blog" className="hover:underline">← All posts</Link>
      </p>
    </main>
  );
}
