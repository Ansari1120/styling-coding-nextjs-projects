/** Real inventory signal from Sanity: nothing is shown for untracked or healthy stock. */
export function stockState(p: { stock?: number | null; lowStockThreshold?: number | null }) {
  if (typeof p.stock !== "number") return { kind: "ok" as const };
  if (p.stock <= 0) return { kind: "out" as const };
  const t = typeof p.lowStockThreshold === "number" ? p.lowStockThreshold : 5;
  if (p.stock <= t) return { kind: "low" as const, left: p.stock };
  return { kind: "ok" as const };
}

export default function StockBadge({
  product,
  className = "",
}: {
  product: { stock?: number | null; lowStockThreshold?: number | null };
  className?: string;
}) {
  const s = stockState(product);
  if (s.kind === "ok") return null;
  return s.kind === "out" ? (
    <span className={`rounded-full bg-gray-900 px-2.5 py-1 text-xs font-bold text-white ${className}`}>
      Sold out
    </span>
  ) : (
    <span className={`rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 ${className}`}>
      Only {s.left} left
    </span>
  );
}
