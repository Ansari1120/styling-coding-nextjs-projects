import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "Learn more about Blogista, a modern blogging platform.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
