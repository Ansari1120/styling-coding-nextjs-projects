/** Shared skeleton loaders. Pure markup, usable from server and client components. */

function Status({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function PostCardSkeleton() {
  return (
    <div className="surface overflow-hidden" aria-hidden>
      <div className="skeleton aspect-[16/9] w-full rounded-none" />
      <div className="space-y-2.5 p-4">
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
        <div className="flex items-center justify-between pt-3">
          <div className="flex items-center gap-2">
            <div className="skeleton h-7 w-7 rounded-full" />
            <div className="space-y-1.5">
              <div className="skeleton h-3 w-24" />
              <div className="skeleton h-3 w-16" />
            </div>
          </div>
          <div className="skeleton h-6 w-12 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function PostGridSkeleton({ count = 6, label = "Loading posts" }: { count?: number; label?: string }) {
  return (
    <Status label={label} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <PostCardSkeleton key={i} />
      ))}
    </Status>
  );
}

/** Heading + toolbar + grid, matching the post list pages. */
export function PostListPageSkeleton({ count = 6 }: { count?: number }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4" aria-hidden>
        <div className="space-y-2">
          <div className="skeleton h-9 w-64 max-w-full" />
          <div className="skeleton h-4 w-72 max-w-full" />
        </div>
        <div className="skeleton h-11 w-40 rounded-xl" />
      </div>
      <div className="mt-6">
        <PostGridSkeleton count={count} />
      </div>
    </main>
  );
}

export function ArticleSkeleton({ label = "Loading article" }: { label?: string }) {
  return (
    <Status label={label} className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div className="space-y-4" aria-hidden>
        <div className="skeleton h-4 w-24" />
        <div className="skeleton h-10 w-full" />
        <div className="skeleton h-10 w-2/3" />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <div className="skeleton h-4 w-20" />
          <div className="skeleton h-8 w-24 rounded-full" />
          <div className="skeleton h-8 w-20 rounded-full" />
        </div>
        <div className="skeleton aspect-[1200/630] w-full rounded-2xl" />
        <div className="space-y-3 pt-4">
          {[100, 96, 100, 90, 100, 70].map((w, i) => (
            <div key={i} className="skeleton h-4" style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="space-y-3 pt-2">
          {[100, 92, 80].map((w, i) => (
            <div key={i} className="skeleton h-4" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    </Status>
  );
}

export function SettingsSkeleton() {
  return (
    <Status label="Loading settings" className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <div className="space-y-6" aria-hidden>
        <div className="surface flex items-center gap-4 p-5">
          <div className="skeleton h-[72px] w-[72px] rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-6 w-48" />
            <div className="skeleton h-4 w-64 max-w-full" />
          </div>
          <div className="hidden gap-3 sm:flex">
            <div className="skeleton h-14 w-20 rounded-xl" />
            <div className="skeleton h-14 w-20 rounded-xl" />
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-[200px_1fr]">
          <div className="flex gap-2 md:flex-col">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-9 w-28 md:w-full" />
            ))}
          </div>
          <div className="surface space-y-4 p-6">
            <div className="skeleton h-5 w-40" />
            <div className="flex items-center gap-4">
              <div className="skeleton h-[88px] w-[88px] rounded-full" />
              <div className="skeleton h-10 w-36 rounded-xl" />
            </div>
            <div className="skeleton h-11 w-full rounded-xl" />
            <div className="skeleton h-11 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </Status>
  );
}
