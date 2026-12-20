import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Community posts",
  description: "Browse posts from the Blogista community.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
