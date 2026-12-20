import React from "react";
import Fm2 from "../.../../../../public/image.webp";
import m1 from "../.../../../../public/m1.png";
import m2 from "../.../../../../public/m2.png";
import Image from "next/image";
import Link from "next/link";

const items = [
  { name: "Flex Sweatshirt", was: "$100.00", now: "$75.00", img: m2, bg: "bg-[#d0beb0]" },
  { name: "Flex Push Button Bomber", was: "$225.00", now: "$190.00", img: m1, bg: "bg-[#D7D7D9]" },
];

const ProductCorousel = () => (
  <section aria-labelledby="promo-title" className="py-16">
    <div className="mb-8 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Promotions</p>
      <h2 id="promo-title" className="mt-1 text-3xl font-bold text-gray-900">
        Our promotional event
      </h2>
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <div className="flex flex-1 items-end justify-between overflow-hidden rounded-2xl bg-[#D6D6D8] pl-8 pt-8">
          <div className="pb-8">
            <h3 className="text-3xl font-bold lg:text-4xl">
              Up to 60% off
            </h3>
            <p className="mt-2 text-lg font-light">for the summer season</p>
          </div>
          <Image src={Fm2} alt="Summer sale model" className="h-auto w-1/2 object-contain" sizes="25vw" />
        </div>
        <div className="rounded-2xl bg-gray-800 p-6 text-center text-white">
          <h3 className="text-3xl font-bold">Get 30% off</h3>
          <p className="mt-3 text-sm text-gray-300">Use promo code</p>
          <span className="mt-3 inline-block rounded-xl bg-gray-700 px-6 py-2 font-mono tracking-wider">
            DINEWEEKENDSALE
          </span>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((i) => (
          <Link
            key={i.name}
            href="/allProducts"
            className={`flex flex-col justify-between overflow-hidden rounded-2xl px-4 pt-6 ${i.bg} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900`}
          >
            <div className="text-center">
              <p className="text-lg font-medium">{i.name}</p>
              <p className="mt-1">
                <span className="mr-2 text-gray-600 line-through">{i.was}</span>
                <span className="font-bold">{i.now}</span>
              </p>
            </div>
            <Image src={i.img} alt={i.name} className="mt-6 h-auto w-full object-contain" sizes="25vw" />
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default ProductCorousel;
