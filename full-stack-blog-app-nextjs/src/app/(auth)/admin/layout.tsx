import type { Metadata } from "next";
import { redirectIfSignedIn } from "@/lib/authGuard";

export const metadata: Metadata = {
  title: "Admin",
  description: "Blogista admin sign-in.",
  robots: { index: false, follow: false },
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  await redirectIfSignedIn();
  return <>{children}</>;
}
