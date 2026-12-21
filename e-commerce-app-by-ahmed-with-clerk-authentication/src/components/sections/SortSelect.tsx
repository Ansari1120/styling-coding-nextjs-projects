"use client";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpDown, Check, ChevronDown } from "lucide-react";
import { SORTS } from "@/lib/sort";

/**
 * Sort dropdown (accessible listbox). Keeps the page's other query params, which the
 * server page passes in via `params`.
 */
export default function SortSelect({
  value,
  params = {},
}: {
  value: string;
  params?: Record<string, string>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pending, startTransition] = useTransition();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const currentIndex = Math.max(0, SORTS.findIndex((s) => s.value === value));
  const current = SORTS[currentIndex];

  const close = (focusButton = true) => {
    setOpen(false);
    if (focusButton) button.current?.focus();
  };

  const choose = (next: string) => {
    close();
    if (next === value) return;
    const q = new URLSearchParams(params);
    if (next === "featured") q.delete("sort");
    else q.set("sort", next);
    const qs = q.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  useEffect(() => {
    if (!open) return;
    setActive(currentIndex);
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open, currentIndex]);

  // Move focus into the list when it opens so arrow keys work.
  useEffect(() => {
    if (open) document.getElementById(`${listId}-list`)?.focus();
  }, [open, listId]);

  const onButtonKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
    }
  };

  const onListKey = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((i) => (i + 1) % SORTS.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((i) => (i - 1 + SORTS.length) % SORTS.length);
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(SORTS.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(SORTS[active].value);
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
    }
  };

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${listId}-list` : undefined}
        aria-label={`Sort by: ${current.label}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onButtonKey}
        className={`inline-flex h-11 items-center gap-2 rounded-full border border-gray-300 bg-white px-4 text-sm font-medium text-gray-900 shadow-sm transition hover:border-gray-400 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 ${
          pending ? "opacity-70" : ""
        }`}
      >
        <ArrowUpDown className="h-4 w-4 text-gray-500" aria-hidden="true" />
        <span className="hidden text-gray-500 sm:inline">Sort by</span>
        <span>{current.label}</span>
        <ChevronDown
          className={`h-4 w-4 text-gray-500 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={`${listId}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label="Sort products"
          aria-activedescendant={`${listId}-opt-${active}`}
          onKeyDown={onListKey}
          className="absolute right-0 z-30 mt-2 w-60 origin-top-right rounded-2xl border border-gray-200 bg-white p-1.5 shadow-xl focus:outline-none animate-in fade-in-0 zoom-in-95"
        >
          {SORTS.map((s, i) => {
            const selected = s.value === value;
            return (
              <li
                key={s.value}
                id={`${listId}-opt-${i}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(s.value)}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm ${
                  i === active ? "bg-gray-100" : ""
                } ${selected ? "font-semibold text-gray-900" : "text-gray-700"}`}
              >
                {s.label}
                {selected && <Check className="h-4 w-4 text-gray-900" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
