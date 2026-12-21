"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Menu, ShoppingCart, ChevronRight, Heart } from "lucide-react";
import { useWishlist } from "@/lib/shopperStore";
import { SignedIn, SignedOut, UserButton, useAuth } from "@clerk/nextjs";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./../ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { RootState } from "@/app/store/store";
import type { AppDispatch } from "@/app/store/store";
import { refreshCart } from "@/lib/cartClient";
import type { NavRow } from "@/lib/seo";
import SearchBox from "./SearchBox";

const CATEGORIES = [
  { slug: "male", label: "Male" },
  { slug: "female", label: "Female" },
  { slug: "kids", label: "Kids" },
];

type TypesByCategory = Record<string, string[]>;

const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const linkBase =
  "rounded-md px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900";

const Navbar = ({ nav = [] }: { nav?: NavRow[] }) => {
  const { userId, isLoaded } = useAuth();
  const wishCount = useWishlist().items.length;
  const cartValue = useSelector((state: RootState) => state.cart.totalQuantity);
  const dispatch = useDispatch<AppDispatch>();
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    // Signed-in user or guest: the API returns only this shopper's rows.
    refreshCart(dispatch);
  }, [isLoaded, userId, pathname]);

  // Dropdown data: distinct product types per category (server-fetched; empty = graceful fallback)
  const { types, allTypes, onSale } = useMemo(() => {
    const byCat: TypesByCategory = {};
    const all = new Set<string>();
    let sale = false;
    nav.forEach((r) => {
      const t = r.type?.trim().toLowerCase();
      if (r.salePrice && r.price && r.salePrice < r.price) sale = true;
      if (!t) return;
      all.add(t);
      if (r.cat) byCat[r.cat] = Array.from(new Set([...(byCat[r.cat] ?? []), t]));
    });
    return { types: byCat, allTypes: Array.from(all).sort(), onSale: sale };
  }, [nav]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname?.startsWith(href + "/");

  const activeCls = (href: string) =>
    isActive(href) ? "bg-gray-100 text-gray-900" : "";

  const tabs = [
    ...CATEGORIES.map((c) => ({
      label: c.label,
      href: `/category/${c.slug}`,
      shopAll: `Shop all ${c.label.toLowerCase()}`,
      items: (types[c.slug] ?? []).map((t) => ({
        label: titleCase(t),
        href: `/category/${c.slug}?type=${encodeURIComponent(t)}`,
      })),
    })),
    {
      label: "All Products",
      href: "/allProducts",
      shopAll: "Browse everything",
      items: allTypes.map((t) => ({
        label: titleCase(t),
        href: `/allProducts?type=${encodeURIComponent(t)}`,
      })),
    },
  ];

  const CartLink = ({ className = "" }: { className?: string }) => (
    <Link
      href="/userCart"
      aria-label={`Shopping cart, ${cartValue} item${cartValue === 1 ? "" : "s"}`}
      className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-900 transition hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 ${className}`}
    >
      <ShoppingCart className="h-5 w-5" aria-hidden="true" />
      {cartValue > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#f02d34] px-1 text-[11px] font-bold leading-none text-white"
        >
          {cartValue}
        </span>
      )}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/70 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="Threadvale home"
          className="mr-2 shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          <Image
            className="h-9 w-auto object-contain"
            src="/logo.svg"
            unoptimized
            alt="Threadvale"
            width={142}
            height={36}
            priority
          />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <Link
                  href="/"
                  aria-current={pathname === "/" ? "page" : undefined}
                  className={`${linkBase} inline-flex h-10 items-center ${activeCls("/")}`}
                >
                  Home
                </Link>
              </NavigationMenuItem>
              {tabs.map((tab) => (
                <NavigationMenuItem key={tab.href} className="relative">
                  <NavigationMenuTrigger
                    className={`${linkBase} bg-transparent ${activeCls(tab.href)} data-[state=open]:bg-gray-100`}
                  >
                    {tab.label}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent className="absolute left-0 top-full z-50 w-64 pt-2">
                    <ul className="w-56 whitespace-nowrap rounded-xl border bg-white p-2 shadow-xl">
                      <li>
                        <NavigationMenuLink asChild>
                          <Link
                            href={tab.href}
                            className="flex items-center justify-between rounded-lg bg-gray-900 px-3 py-2 text-sm font-semibold text-white hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
                          >
                            {tab.shopAll}
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </NavigationMenuLink>
                      </li>
                      {tab.items.map((it) => (
                        <li key={it.href}>
                          <NavigationMenuLink asChild>
                            <Link
                              href={it.href}
                              className="mt-1 block rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus-visible:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
                            >
                              {it.label}
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ))}
              {onSale && (
              <NavigationMenuItem>
                <Link
                  href="/allProducts?sale=1"
                  className={`${linkBase} inline-flex h-10 items-center !text-[#f02d34]`}
                >
                  Sale
                </Link>
              </NavigationMenuItem>
              )}
            </NavigationMenuList>
          </NavigationMenu>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <SearchBox items={nav} className="hidden w-48 md:block xl:w-64" />
          <Link
            href="/wishlist"
            aria-label={`Wishlist, ${wishCount} item${wishCount === 1 ? "" : "s"}`}
            className="relative hidden h-10 w-10 items-center justify-center rounded-full text-gray-900 transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 sm:inline-flex"
          >
            <Heart className="h-5 w-5" aria-hidden="true" />
            {wishCount > 0 && (
              <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-gray-900 px-1 text-[11px] font-bold leading-none text-white">
                {wishCount}
              </span>
            )}
          </Link>
          <CartLink />
          <div className="hidden items-center gap-2 md:flex">
            <SignedOut>
              <Link
                href="/sign-in"
                className="rounded-full px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
              >
                Sign up
              </Link>
            </SignedOut>
            <SignedIn>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
          </div>

          <div className="lg:hidden">
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger
                aria-label="Open menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
              >
                <Menu className="h-6 w-6" aria-hidden="true" />
              </SheetTrigger>
              <SheetContent className="overflow-y-auto">
                <SheetHeader>
                  <SheetTitle className="text-left">Menu</SheetTitle>
                  <SheetDescription className="sr-only">
                    Site navigation, search and account links
                  </SheetDescription>
                </SheetHeader>
                <SearchBox
                  items={nav}
                  className="mt-4 md:hidden"
                  onNavigate={() => setSheetOpen(false)}
                />
                <nav aria-label="Mobile" className="mt-4">
                  <ul className="space-y-1">
                    {[
                      { label: "Home", href: "/" },
                      ...tabs.map((t) => ({ label: t.label, href: t.href })),
                      ...(onSale ? [{ label: "Sale", href: "/allProducts?sale=1" }] : []),
                      { label: wishCount ? `Wishlist (${wishCount})` : "Wishlist", href: "/wishlist" },
                      { label: cartValue ? `Cart (${cartValue})` : "Cart", href: "/userCart" },
                    ].map((l) => (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          onClick={() => setSheetOpen(false)}
                          aria-current={isActive(l.href.split("?")[0]) ? "page" : undefined}
                          className={`block rounded-lg px-3 py-3 text-base font-medium text-gray-800 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 ${activeCls(l.href.split("?")[0])}`}
                        >
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
                <div className="mt-6 flex gap-2 border-t pt-4 md:hidden">
                  <SignedOut>
                    <Link
                      href="/sign-in"
                      onClick={() => setSheetOpen(false)}
                      className="flex-1 rounded-full border px-4 py-2 text-center text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/sign-up"
                      onClick={() => setSheetOpen(false)}
                      className="flex-1 rounded-full bg-gray-900 px-4 py-2 text-center text-sm font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
                    >
                      Sign up
                    </Link>
                  </SignedOut>
                  <SignedIn>
                    <UserButton afterSignOutUrl="/" />
                  </SignedIn>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
