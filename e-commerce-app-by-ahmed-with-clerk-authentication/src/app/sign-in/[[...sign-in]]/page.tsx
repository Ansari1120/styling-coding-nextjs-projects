import { SignIn } from "@clerk/nextjs";
import AuthShell from "@/components/sections/AuthShell";
import GuestButton from "@/components/sections/GuestButton";

export default function Page() {
  return (
    <AuthShell>
      <SignIn />
      <div className="mt-4 w-full max-w-[400px] px-4 text-center">
        <p className="mb-3 text-sm text-gray-500">or</p>
        <GuestButton />
        <p className="mt-2 text-xs text-gray-500">No account needed to browse and check out.</p>
      </div>
    </AuthShell>
  );
}
