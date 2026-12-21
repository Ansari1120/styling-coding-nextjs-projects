import { getServerSession } from "next-auth";
import { options } from "@/app/api/auth/[...nextauth]/options";
import SiteHeader from "@/app/components/site/SiteHeader";
import SiteFooter from "@/app/components/site/SiteFooter";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let session = null;
  try {
    session = await getServerSession(options);
  } catch {
    session = null;
  }
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="site-skip-link">
        Skip to content
      </a>
      {session ? null : <SiteHeader />}
      <div className="flex-1">{children}</div>
      <SiteFooter signedIn={!!session} />
    </div>
  );
}
