import AuthProvider from "@/context/authProvider";
import Header from "./components/header";
import { getServerSession } from "next-auth";
import { options } from "./api/auth/[...nextauth]/options";
import "./globals.css";
import { Poppins } from "next/font/google";
import type { Metadata } from "next";
import Navbar from "./components/navbar";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://full-stack-blog-app-nextjs-1dqo.vercel.app"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Blogista – Share your stories", template: "%s | Blogista" },
  description:
    "Blogista is a modern blogging platform to write, publish and discover great stories.",
  applicationName: "Blogista",
  alternates: { canonical: "/", types: { "application/rss+xml": "/feed.xml" } },
  openGraph: {
    type: "website",
    siteName: "Blogista",
    title: "Blogista – Share your stories",
    description:
      "Write, publish and discover great stories on Blogista.",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "Blogista – Share your stories",
    description: "Write, publish and discover great stories on Blogista.",
  },
  robots: { index: true, follow: true },
};

{
  /* <link rel="icon" href="/favicon.ico" sizes="any" /> */
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let session = null;
  try {
    session = await getServerSession(options);
  } catch {
    session = null;
  }
  return (
    <html lang="en">
      <body className={poppins.className}>
        <AuthProvider>
            <div className="bg-scroll bg-my_bg_image bg-cover mx-auto py-5 justify-center bg-no-repeat">
              {session ? <Navbar /> : null}
              {children}
            </div>
        </AuthProvider>
      </body>
    </html>
  );
}
