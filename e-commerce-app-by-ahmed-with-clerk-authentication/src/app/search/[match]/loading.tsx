import { LoadingRegion, PageHeaderSkeleton, ProductGridSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion label="Searching…">
      <PageHeaderSkeleton chips={false} />
      <ProductGridSkeleton />
    </LoadingRegion>
  );
}
