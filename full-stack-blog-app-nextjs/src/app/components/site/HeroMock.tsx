import { Heart, Image as ImageIcon, MessageCircle } from "lucide-react";

/** CSS-only product illustration. Decorative. */
export default function HeroMock() {
  return (
    <div aria-hidden="true" className="site-mock relative mx-auto w-full max-w-3xl">
      <div className="site-mock-glow" />
      <div className="surface relative overflow-hidden shadow-xl">
        <div className="flex items-center gap-1.5 border-b bg-muted px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          <span className="ml-3 hidden h-5 w-48 rounded-md bg-card sm:block" />
        </div>
        <div className="grid gap-0 sm:grid-cols-[1.4fr_1fr]">
          <div className="p-5 sm:p-8">
            <div className="flex items-center gap-1.5 text-zinc-400">
              <span className="h-6 w-6 rounded bg-muted" />
              <span className="h-6 w-6 rounded bg-muted" />
              <span className="h-6 w-6 rounded bg-muted" />
              <span className="ml-1 h-6 w-6 rounded bg-accent" />
            </div>
            <div className="mt-5 h-5 w-3/4 rounded bg-zinc-800" />
            <div className="mt-5 space-y-2.5">
              <div className="h-2.5 w-full rounded bg-zinc-200" />
              <div className="h-2.5 w-11/12 rounded bg-zinc-200" />
              <div className="h-2.5 w-4/5 rounded bg-zinc-200" />
            </div>
            <div className="mt-5 flex h-24 items-center justify-center rounded-lg border border-dashed border-input bg-accent/60 text-primary sm:h-28">
              <ImageIcon className="h-7 w-7" />
            </div>
            <div className="mt-5 space-y-2.5">
              <div className="h-2.5 w-full rounded bg-zinc-200" />
              <div className="h-2.5 w-2/3 rounded bg-zinc-200" />
            </div>
          </div>
          <div className="hidden border-l bg-muted/50 p-6 sm:block">
            <div className="h-3 w-20 rounded bg-zinc-300" />
            <div className="mt-4 space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-lg border bg-card p-3 shadow-sm">
                  <div className="h-2.5 w-3/4 rounded bg-zinc-300" />
                  <div className="mt-2 h-2 w-full rounded bg-zinc-200" />
                  <div className="mt-3 flex items-center gap-3 text-zinc-400">
                    <Heart className="h-3.5 w-3.5" />
                    <MessageCircle className="h-3.5 w-3.5" />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex h-9 items-center justify-center rounded-lg bg-primary text-xs font-medium text-primary-foreground">
              Publish
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
