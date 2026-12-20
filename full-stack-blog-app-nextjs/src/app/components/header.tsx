import Link from "next/link";
import ProfileContext from "./profileContext";
import { fetchSession } from "./Profile";

export default async function Header() {
  const session = await fetchSession();

  return (
    <header className="border-b bg-background">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6"
      >
        <Link href="/" className="font-semibold tracking-tight">
          Blogista
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/api/auth/signin" className="btn btn-ghost btn-sm">
            Sign in
          </Link>
          <ProfileContext session={session} />
        </div>
      </nav>
    </header>
  );
}
