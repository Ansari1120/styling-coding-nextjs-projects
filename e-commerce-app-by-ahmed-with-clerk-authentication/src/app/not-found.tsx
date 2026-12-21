import Link from "next/link";

const btn =
  "rounded-full px-6 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2";

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-semibold text-[#c8171d]">404</p>
      <h1 className="mt-2 text-3xl font-extrabold">Page not found</h1>
      <p className="mt-2 max-w-md text-gray-600">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/allProducts" className={`${btn} bg-gray-900 text-white hover:bg-gray-700`}>
          Browse products
        </Link>
        <Link href="/" className={`${btn} border border-gray-300 hover:border-gray-900`}>
          Go home
        </Link>
      </div>
    </div>
  );
}
