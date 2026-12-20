
import AllShoppingDetails from "@/components/sections/allShoppingDetails";
import UserCartDetails from "@/components/sections/userCartDetails";
import { cookies } from "next/headers";
import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your Cart",
  robots: { index: false, follow: false },
};

const page = () => {
  const userId = cookies().get("user_id")?.value;

  return (
    <>
      <div className="flex justify-between gap-10 py-10 flex-wrap">
        {/* left Div */}
        <div className="">
          <h1 className="font-bold text-3xl tracking-tight">
            Shopping Cart
          </h1>
          <UserCartDetails uid={userId}/>
        </div>
        <div className="">
          <AllShoppingDetails />{" "}
        </div>
      </div>
    </>
  );
};

export default page;
