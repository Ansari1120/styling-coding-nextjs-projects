import { LoadingRegion, PageHeaderSkeleton, ProductGridSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion label="Loading products…">
      <PageHeaderSkeleton />
      <ProductGridSkeleton />
    </LoadingRegion>
  );
}
