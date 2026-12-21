import { LoadingRegion, PageHeaderSkeleton, ProductGridSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion label="Loading page…">
      <div className="grid items-center gap-10 py-10 lg:grid-cols-2 lg:py-16">
        <div>
          <Skeleton className="h-7 w-36 rounded-full" />
          <Skeleton className="mt-6 h-12 w-full max-w-md" />
          <Skeleton className="mt-3 h-12 w-2/3" />
          <Skeleton className="mt-5 h-4 w-full max-w-lg" />
          <Skeleton className="mt-2 h-4 w-3/4" />
          <Skeleton className="mt-8 h-12 w-44 rounded-full" />
        </div>
        <Skeleton className="mx-auto aspect-square w-full max-w-xl rounded-full" />
      </div>
      <PageHeaderSkeleton chips={false} />
      <ProductGridSkeleton count={4} />
    </LoadingRegion>
  );
}
