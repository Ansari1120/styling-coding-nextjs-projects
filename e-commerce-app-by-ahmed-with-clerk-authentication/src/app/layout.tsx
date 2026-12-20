import type { Metadata } from "next";
import Navbar from "@/components/sections/Navbar";
import "./globals.css";
import ShoppingAssistant from "@/components/assistant/ShoppingAssistant";
import Footer from "@/components/sections/Footer";
import Providers from "@/components/sections/provider";
import { ClerkProvider } from "@clerk/nextjs";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, getNavData } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Everyday essentials for men, women & kids`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["clothing", "streetwear", "jackets", "men", "women", "kids", "online store"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Everyday essentials`,
    description: SITE_DESCRIPTION,
    url: "/",
    images: [{ url: "/header.webp", alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Everyday essentials`,
    description: SITE_DESCRIPTION,
    images: ["/header.webp"],
  },
  robots: { index: true, follow: true },
  themeColor: "#ffffff",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nav = await getNavData();
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="min-h-screen bg-white text-gray-900 antialiased">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-gray-900 focus:px-4 focus:py-2 focus:text-white"
          >
            Skip to content
          </a>
          <Providers>
            <Navbar nav={nav} />
            <main id="main" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              {children}
            </main>
            <Footer />
          </Providers>
          <ShoppingAssistant />
        </body>
      </html>
    </ClerkProvider>
  );
}
