"use client";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { client } from "@/lib/sanityClient";

type Suggestion = { id: string; name: string; type?: string };
let cache: Suggestion[] | null = null;

export default function SearchBox({
  className = "",
  onNavigate,
  autoFocus,
}: {
  className?: string;
  onNavigate?: () => void;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const listId = useId();
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [items, setItems] = useState<Suggestion[]>(cache ?? []);
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim().toLowerCase()), 150);
    return () => clearTimeout(t);
  }, [q]);

  const load = async () => {
    if (cache) return;
    try {
      cache = await client.fetch(
        `*[_type == 'product' && defined(id)]{id, name, type}`
      );
      setItems(cache ?? []);
    } catch {
      cache = [];
    }
  };

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const matches = debounced
    ? items.filter((p) => p.name?.toLowerCase().includes(debounced)).slice(0, 5)
    : [];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    setOpen(false);
    router.push(`/search/${encodeURIComponent(term)}`);
    onNavigate?.();
  };

  return (
    <form
      ref={wrap}
      role="search"
      onSubmit={submit}
      className={`relative ${className}`}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <label htmlFor={`${listId}-q`} className="sr-only">
        Search products
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
      />
      <input
        id={`${listId}-q`}
        type="search"
        value={q}
        autoFocus={autoFocus}
        autoComplete="off"
        placeholder="Search products"
        aria-controls={listId}
        role="combobox"
        aria-expanded={open && matches.length > 0}
        onFocus={() => {
          load();
          setOpen(true);
        }}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        className="h-10 w-full rounded-full border border-gray-200 bg-gray-50 pl-9 pr-9 text-sm outline-none transition focus:border-gray-900 focus:bg-white focus-visible:ring-2 focus-visible:ring-gray-900/20 [&::-webkit-search-cancel-button]:hidden"
      />
      {q && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => setQ("")}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      {open && matches.length > 0 && (
        <ul
          id={listId}
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border bg-white p-1 shadow-xl"
        >
          {matches.map((m) => (
            <li key={m.id}>
              <Link
                href={`/allProducts/${m.id}`}
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-gray-100 focus-visible:bg-gray-100 focus-visible:outline-none"
              >
                <span className="font-medium">{m.name}</span>
                {m.type && (
                  <span className="text-xs capitalize text-gray-500">{m.type}</span>
                )}
              </Link>
            </li>
          ))}
          <li>
            <button
              type="submit"
              className="w-full rounded-lg px-3 py-2 text-left text-xs text-gray-500 hover:bg-gray-100"
            >
              See all results for “{q.trim()}”
            </button>
          </li>
        </ul>
      )}
    </form>
  );
}
