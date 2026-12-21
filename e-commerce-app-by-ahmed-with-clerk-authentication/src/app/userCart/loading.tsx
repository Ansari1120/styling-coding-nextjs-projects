import { CartSkeleton, LoadingRegion, Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion label="Loading your cart…" className="py-8 lg:py-10">
      <Skeleton className="mb-8 h-9 w-56" />
      <CartSkeleton />
    </LoadingRegion>
  );
}
