export default function PageHero({
  eyebrow,
  title,
  lead,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
}) {
  return (
    <section className="site-hero-bg border-b">
      <div className="mx-auto w-full max-w-4xl px-4 py-14 text-center sm:px-6 sm:py-20">
        {eyebrow && <p className="badge mb-4">{eyebrow}</p>}
        <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
          {title}
        </h1>
        {lead && (
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            {lead}
          </p>
        )}
      </div>
    </section>
  );
}
