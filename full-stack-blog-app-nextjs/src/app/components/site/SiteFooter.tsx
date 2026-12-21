import Link from "next/link";
import { Rss } from "lucide-react";
import Logo from "./Logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { name: "Blog", href: "/blog" },
      { name: "Get started", href: "/register", guestOnly: true },
      { name: "Sign in", href: "/login", guestOnly: true },
      { name: "Dashboard", href: "/blogs", memberOnly: true },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About", href: "/about" },
      { name: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Terms of Service", href: "/terms" },
    ],
  },
];

export default function SiteFooter({ signedIn = false }: { signedIn?: boolean }) {
  const columns = COLUMNS.map((c) => ({
    ...c,
    links: c.links.filter((l: any) => !(signedIn && l.guestOnly) && !(!signedIn && l.memberOnly)),
  }));
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_2fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              A calm, focused place to write, publish and share your stories.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h2 className="text-sm font-semibold text-foreground">{col.title}</h2>
                <ul className="mt-3 space-y-2">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="rounded text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {l.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 Blogista · Built by{" "}
            <span className="font-medium text-foreground">Ahmed Ali Ansari</span>
          </p>
          <a
            href="/feed.xml"
            className="inline-flex items-center gap-1.5 rounded hover:text-foreground"
          >
            <Rss className="h-3.5 w-3.5" aria-hidden /> RSS feed
          </a>
        </div>
      </div>
    </footer>
  );
}
