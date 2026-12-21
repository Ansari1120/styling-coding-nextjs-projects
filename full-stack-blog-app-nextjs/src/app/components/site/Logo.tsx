import Image from "next/image";
import Link from "next/link";
import BlogLogo from "../../../../public/blog.png";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Blogista home"
      className={`inline-flex items-center gap-2 rounded-lg text-base font-semibold tracking-tight text-foreground ${className}`}
    >
      <Image src={BlogLogo} alt="" width={28} height={28} className="h-7 w-7 rounded-md" />
      <span>Blogista</span>
    </Link>
  );
}
