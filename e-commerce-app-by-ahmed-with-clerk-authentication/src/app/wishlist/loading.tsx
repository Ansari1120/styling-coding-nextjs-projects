import { LoadingRegion, PageHeaderSkeleton, ProductGridSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion label="Loading wishlist…">
      <PageHeaderSkeleton chips={false} />
      <ProductGridSkeleton count={4} />
    </LoadingRegion>
  );
}
