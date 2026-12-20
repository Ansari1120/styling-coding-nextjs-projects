import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <p className="text-sm font-semibold text-[#f02d34]">404</p>
      <h1 className="mt-2 text-3xl font-extrabold">Page not found</h1>
      <p className="mt-2 text-gray-600">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Link
        href="/allProducts"
        className="mt-5 rounded-full bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700"
      >
        Browse products
      </Link>
    </div>
  );
}
