import Link from "next/link";

export default function PageHeader({
  title,
  subtitle,
  chips,
  actions,
}: {
  title: string;
  subtitle?: string;
  chips?: { label: string; href: string; active?: boolean }[];
  actions?: React.ReactNode;
}) {
  return (
    <div className="pb-6 pt-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
        {title}
      </h1>
      {subtitle && <p className="mt-2 text-gray-600">{subtitle}</p>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
      {chips && chips.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Filter by type">
          {chips.map((c) => (
            <li key={c.href}>
              <Link
                href={c.href}
                aria-current={c.active ? "true" : undefined}
                className={`inline-block rounded-full border px-4 py-1.5 text-sm capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 ${
                  c.active
                    ? "border-gray-900 bg-gray-900 text-white"
                    : "border-gray-200 text-gray-700 hover:border-gray-900"
                }`}
              >
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {actions && <div className="ml-auto">{actions}</div>}
      </div>
    </div>
  );
}
