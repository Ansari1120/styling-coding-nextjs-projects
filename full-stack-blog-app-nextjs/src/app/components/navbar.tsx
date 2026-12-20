import Link from "next/link";
import React from "react";
import { fetchSession } from "./Profile";
import ProfileContext from "./profileContext";
import Image from "next/image";
import BlogLogo from "../../../public/blog.png";

const ProfileComponent = async () => {
  const session = await fetchSession();
  return <ProfileContext session={session} />;
};

const Navbar = () => {
  const navItems = [
    { name: "Home", route: "/" },
    { name: "Blogs", route: "/public_blogs" },
  ];
  return (
    <header className="sticky top-0 z-40 -mt-5 mb-0 border-b bg-background/85 backdrop-blur">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg font-semibold tracking-tight"
            aria-label="Blogista home"
          >
            <Image
              src={BlogLogo}
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 rounded-md"
            />
            <span>Blogista</span>
          </Link>
          <ul className="hidden items-center gap-1 sm:flex">
            {navItems.map((item) => (
              <li key={item.route}>
                <Link
                  href={item.route}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <ProfileComponent />
      </nav>
    </header>
  );
};

export default Navbar;
