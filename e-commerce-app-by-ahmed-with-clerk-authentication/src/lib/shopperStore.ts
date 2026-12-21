"use client";
import { useSyncExternalStore } from "react";

export type SavedProduct = {
  id: string;
  name: string;
  price: number;
  salePrice?: number | null;
  image: string | null;
  type?: string;
};

/** Tiny localStorage-backed store (no account needed, works for guests). */
function makeStore(key: string, max: number) {
  const EVT = `dm-store:${key}`;
  let cache: SavedProduct[] | null = null;
  const EMPTY: SavedProduct[] = [];

  const read = (): SavedProduct[] => {
    if (typeof window === "undefined") return EMPTY;
    if (cache) return cache;
    try {
      const v = JSON.parse(localStorage.getItem(key) || "[]");
      cache = Array.isArray(v) ? v : [];
    } catch {
      cache = [];
    }
    return cache;
  };
  const write = (next: SavedProduct[]) => {
    cache = next.slice(0, max);
    try {
      localStorage.setItem(key, JSON.stringify(cache));
    } catch {
      /* storage full or blocked: keep in memory */
    }
    window.dispatchEvent(new Event(EVT));
  };
  const subscribe = (cb: () => void) => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = null;
        cb();
      }
    };
    window.addEventListener(EVT, cb);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVT, cb);
      window.removeEventListener("storage", onStorage);
    };
  };
  return { read, write, subscribe, empty: EMPTY };
}

const wish = makeStore("dm_wishlist", 100);
const recent = makeStore("dm_recent", 12);

export const toSaved = (p: any): SavedProduct => ({
  id: String(p.id),
  name: p.name,
  price: p.price,
  salePrice: p.salePrice ?? null,
  image: typeof p.image === "string" ? p.image : p.image?.src ?? null,
  type: p.type,
});

export function useWishlist() {
  const items = useSyncExternalStore(wish.subscribe, wish.read, () => wish.empty);
  const has = (id: string) => items.some((i) => i.id === id);
  const toggle = (p: any) => {
    const id = String(p.id);
    wish.write(has(id) ? items.filter((i) => i.id !== id) : [toSaved(p), ...items]);
    return !has(id);
  };
  const remove = (id: string) => wish.write(items.filter((i) => i.id !== id));
  return { items, has, toggle, remove };
}

export function useRecentlyViewed() {
  const items = useSyncExternalStore(recent.subscribe, recent.read, () => recent.empty);
  const record = (p: any) => {
    const s = toSaved(p);
    const cur = recent.read();
    if (cur[0]?.id === s.id) return;
    recent.write([s, ...cur.filter((i) => i.id !== s.id)]);
  };
  return { items, record };
}
