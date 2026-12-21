import { LoadingRegion, ProductDetailSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion label="Loading product…">
      <ProductDetailSkeleton />
    </LoadingRegion>
  );
}
