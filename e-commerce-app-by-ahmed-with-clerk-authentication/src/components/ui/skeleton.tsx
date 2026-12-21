import { cn } from "@/lib/utils";

/** Pulsing placeholder block. Decorative: wrap groups in <LoadingRegion>. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none", className)}
    />
  );
}

/** Announces a loading state to assistive tech around a group of skeletons. */
export function LoadingRegion({
  label = "Loading…",
  className,
  children,
}: {
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col">
      <Skeleton className="aspect-[4/5] w-full rounded-xl" />
      <Skeleton className="mt-3 h-4 w-3/4" />
      <Skeleton className="mt-2 h-3 w-1/3" />
      <Skeleton className="mt-2 h-4 w-1/4" />
      <Skeleton className="mt-3 h-10 w-full rounded-full" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function PageHeaderSkeleton({ chips = true }: { chips?: boolean }) {
  return (
    <div className="pb-6 pt-8">
      <Skeleton className="h-9 w-56 sm:h-10 sm:w-72" />
      <Skeleton className="mt-3 h-4 w-24" />
      {chips && (
        <div className="mt-5 flex flex-wrap gap-2">
          {[16, 20, 24, 20].map((w, i) => (
            <Skeleton key={i} className={cn("h-8 rounded-full", w === 16 ? "w-16" : w === 20 ? "w-20" : "w-24")} />
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="py-8 lg:py-12">
      <Skeleton className="mb-6 h-4 w-56" />
      <div className="grid gap-10 lg:grid-cols-2">
        <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
        <div className="lg:py-4">
          <Skeleton className="h-9 w-3/4 lg:h-12" />
          <Skeleton className="mt-3 h-5 w-24" />
          <Skeleton className="mt-6 h-9 w-32" />
          <Skeleton className="mt-4 h-4 w-full max-w-prose" />
          <Skeleton className="mt-2 h-4 w-2/3" />
          <Skeleton className="mt-8 h-4 w-24" />
          <div className="mt-3 flex gap-3">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-11 w-11 rounded-full" />
            ))}
          </div>
          <Skeleton className="mt-6 h-11 w-36 rounded-full" />
          <div className="mt-6 flex gap-3">
            <Skeleton className="h-12 w-full max-w-xs rounded-full" />
            <Skeleton className="h-12 w-12 rounded-full" />
          </div>
          <Skeleton className="mt-8 h-24 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function CartRowSkeleton() {
  return (
    <div className="flex gap-4 rounded-2xl border border-gray-200 p-4">
      <Skeleton className="h-28 w-24 shrink-0 rounded-xl sm:h-36 sm:w-28" />
      <div className="flex flex-1 flex-col">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="mt-2 h-4 w-1/4" />
        <Skeleton className="mt-2 h-4 w-1/3" />
        <div className="mt-auto flex items-center justify-between pt-4">
          <Skeleton className="h-10 w-28 rounded-full" />
          <Skeleton className="h-5 w-16" />
        </div>
      </div>
    </div>
  );
}

export function CartSkeleton({ rows = 2 }: { rows?: number }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        {Array.from({ length: rows }, (_, i) => (
          <CartRowSkeleton key={i} />
        ))}
      </div>
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}
