import GuestNotice from "@/components/sections/GuestNotice";
import UserCartDetails from "@/components/sections/userCartDetails";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your Cart",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <div className="py-8 lg:py-10">
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Shopping cart</h1>
      <div className="mt-4 max-w-3xl">
        <GuestNotice />
      </div>
      <UserCartDetails />
    </div>
  );
}
