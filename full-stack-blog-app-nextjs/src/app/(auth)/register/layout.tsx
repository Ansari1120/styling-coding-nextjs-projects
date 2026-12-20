import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Join Blogista and start publishing your stories.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
