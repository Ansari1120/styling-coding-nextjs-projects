import type { Metadata } from "next";
import { redirectIfSignedIn } from "@/lib/authGuard";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to Blogista to write and manage your posts.",
  robots: { index: false, follow: false },
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  await redirectIfSignedIn();
  return <>{children}</>;
}
