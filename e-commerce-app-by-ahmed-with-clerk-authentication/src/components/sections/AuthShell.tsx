/** Centers Clerk's sign-in/sign-up card on every screen size. */
export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col items-center justify-center py-10">
      {children}
    </div>
  );
}
