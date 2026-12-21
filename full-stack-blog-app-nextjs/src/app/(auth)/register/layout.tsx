import type { Metadata } from "next";
import { redirectIfSignedIn } from "@/lib/authGuard";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Join Blogista and start publishing your stories.",
  robots: { index: false, follow: false },
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  await redirectIfSignedIn();
  return <>{children}</>;
}
