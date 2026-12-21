import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import {
  ArrowRight,
  Gauge,
  KeyRound,
  LayoutDashboard,
  MessageCircle,
  PenLine,
  Search,
} from "lucide-react";
import { options } from "@/app/api/auth/[...nextauth]/options";
import PublicBlogs from "../public_blogs/page";
import HeroMock from "@/app/components/site/HeroMock";
import { SITE_NAME, SITE_URL, excerpt, getPublicPosts } from "@/lib/site";
import { CONTACT_EMAIL } from "@/app/components/site/meta";

const TITLE = "Blogista – Write, publish and share";
const DESCRIPTION =
  "Blogista is a focused blogging platform. Write with a rich-text editor, publish from a simple dashboard and share your stories with readers.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/`,
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const FEATURES = [
  { icon: PenLine, title: "Rich-text editor", text: "Format your writing and add images with built-in uploads." },
  { icon: LayoutDashboard, title: "Your own dashboard", text: "Publish, edit and manage all your posts in one place." },
  { icon: MessageCircle, title: "Comments and likes", text: "Readers can respond to your posts and show appreciation." },
  { icon: KeyRound, title: "Flexible sign-in", text: "Sign in with GitHub, Google, Facebook or just your email." },
  { icon: Search, title: "SEO-ready pages", text: "Public pages come with a sitemap and an RSS feed." },
  { icon: Gauge, title: "Fast on every device", text: "Responsive layouts that feel quick from phone to desktop." },
];

const STEPS = [
  { n: 1, title: "Create your account", text: "Sign up with your email or continue with GitHub, Google or Facebook." },
  { n: 2, title: "Write your story", text: "Use the editor to draft your post, add images and polish it." },
  { n: 3, title: "Publish and share", text: "Hit publish and share the link. Readers can comment and like." },
];

const FAQ = [
  { q: "Is Blogista free to use?", a: "Yes. You can create an account and start writing without paying anything." },
  { q: "Do I need an account to read?", a: "No. Public articles are open to everyone. An account is only needed to write, comment or like." },
  { q: "How can I sign in?", a: "With an email and password, or with your GitHub, Google or Facebook account." },
  { q: "Who owns my content?", a: "You do. You give Blogista a licence only to display it on the service. See the Terms for details." },
  { q: "How do I delete my account or data?", a: `Email ${CONTACT_EMAIL} and we will take care of it. More in the Privacy Policy.` },
];

export default async function Home() {
  let session = null;
  try {
    session = await getServerSession(options);
  } catch {
    session = null;
  }
  if (session) {
    return <PublicBlogs />;
  }

  const { posts } = await getPublicPosts(1);
  const latest = posts.slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description: DESCRIPTION,
      },
      {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        email: CONTACT_EMAIL,
      },
    ],
  };

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* Hero */}
      <section className="site-hero-bg overflow-hidden border-b">
        <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="badge mb-5">A calmer way to blog</p>
            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Write, publish and share, <span className="site-gradient-text">without the noise.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              Blogista gives you a distraction-free editor and a clean home for your articles, so
              you can focus on the words and let readers find them.
            </p>
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <Link href="/register" className="btn btn-primary h-11 px-6 text-base">
                Get started <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/blog" className="btn btn-secondary h-11 px-6 text-base">
                Browse articles
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              or{" "}
              <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
                continue as a guest
              </Link>
            </p>
          </div>
          <div className="mt-14 sm:mt-16">
            <HeroMock />
          </div>
        </div>
      </section>

      {/* Features */}
      <section aria-labelledby="features" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="features" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to publish
          </h2>
          <p className="mt-3 text-muted-foreground">
            The essentials for writing and sharing, nothing you don&apos;t need.
          </p>
        </div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="surface site-card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* How it works */}
      <section aria-labelledby="how" className="border-y bg-card">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <h2 id="how" className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
            How it works
          </h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="relative">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-sm">
                  {s.n}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Latest articles */}
      {latest.length > 0 && (
        <section aria-labelledby="latest" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <h2 id="latest" className="text-3xl font-bold tracking-tight sm:text-4xl">
              Latest articles
            </h2>
            <Link href="/blog" className="shrink-0 text-sm font-medium text-primary underline-offset-4 hover:underline">
              View all
            </Link>
          </div>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {latest.map((p) => (
              <li key={p.id} className="surface site-card flex flex-col p-6">
                <article className="flex h-full flex-col">
                  <time
                    className="text-xs text-muted-foreground"
                    dateTime={new Date(p.createdAt).toISOString()}
                  >
                    {new Date(p.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                  </time>
                  <h3 className="mt-2 text-lg font-semibold leading-snug">
                    <Link href={`/blog/${p.id}`} className="hover:text-primary">
                      {p.title || "Untitled"}
                    </Link>
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {excerpt(p.description, 130)}
                  </p>
                  {p.authorName && <p className="mt-4 text-xs font-medium text-foreground">{p.authorName}</p>}
                </article>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* FAQ */}
      <section aria-labelledby="faq" className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
        <h2 id="faq" className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
          Frequently asked questions
        </h2>
        <div className="mt-10 space-y-3">
          {FAQ.map((f) => (
            <details key={f.q} className="site-faq surface group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {f.q}
                <span className="site-faq-icon" aria-hidden="true" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="site-cta mx-auto max-w-6xl rounded-3xl px-6 py-14 text-center sm:px-12 sm:py-16">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to share your story?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-indigo-100">
            Create a free account and publish your first post in minutes.
          </p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link href="/register" className="btn h-11 bg-white px-6 text-base text-indigo-700 hover:bg-indigo-50">
              Get started
            </Link>
            <Link href="/blog" className="btn h-11 border border-white/40 px-6 text-base text-white hover:bg-white/10">
              Browse articles
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
