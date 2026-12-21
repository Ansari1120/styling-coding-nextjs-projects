import Image from "next/image";
import Link from "next/link";
import { Facebook, Instagram, Twitter } from "lucide-react";
import { SITE_NAME } from "@/lib/seo";

const cols = [
  {
    title: "Shop",
    links: [
      { label: "Men", href: "/category/male" },
      { label: "Women", href: "/category/female" },
      { label: "Kids", href: "/category/kids" },
      { label: "All Products", href: "/allProducts" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Shopping cart", href: "/userCart" },
      { label: "Sign in", href: "/sign-in" },
      { label: "Create account", href: "/sign-up" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Why Threadvale", href: "/#why-us" },
      { label: "Newsletter", href: "/#newsletter" },
    ],
  },
];

const socials = [
  { label: "Twitter", Icon: Twitter },
  { label: "Facebook", Icon: Facebook },
  { label: "Instagram", Icon: Instagram },
];

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-gray-200 bg-gray-50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_repeat(3,1fr)] lg:px-8">
        <div>
          <Image src="/logo.svg" alt={SITE_NAME} width={142} height={36} unoptimized className="h-9 w-auto" />
          <p className="mt-4 max-w-xs text-sm leading-6 text-gray-600">
            A small label offering a thoughtfully curated collection of high
            quality everyday essentials.
          </p>
          <div className="mt-5 flex gap-2">
            {socials.map(({ label, Icon }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="rounded-full bg-gray-200 p-2 text-gray-700 transition hover:bg-gray-900 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-900">
              {c.title}
            </h2>
            <ul className="mt-4 space-y-2">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-gray-600 hover:text-gray-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-gray-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-gray-500 sm:px-6 md:flex-row md:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
          <p>
            Designed &amp; built by{" "}
            <span className="font-semibold text-gray-800">Ahmed Ali Ansari</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
