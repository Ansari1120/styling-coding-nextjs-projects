import type { ReactNode } from "react";
import PageHero from "./PageHero";

export type LegalSection = { id: string; title: string; body: ReactNode };

export default function LegalPage({
  title,
  lead,
  updated,
  sections,
}: {
  title: string;
  lead: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <main id="main">
      <PageHero title={title} lead={lead} />
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:px-8">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav aria-label="On this page" className="text-sm">
            <p className="mb-2 font-semibold text-foreground">On this page</p>
            <ol className="site-toc space-y-1.5 text-muted-foreground">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="rounded hover:text-foreground">
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">Last updated: {updated}</p>
          <div className="site-legal mt-6 max-w-[68ch]">
            {sections.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
                <h2 id={`${s.id}-h`}>{s.title}</h2>
                {s.body}
              </section>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
