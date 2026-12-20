import { ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import ProductList from "@/app/views/ProductList";
import ProductCorousel from "@/app/views/ProductCorousel";
import SectionTwo from "./HeroSection2";
import Newslatter from "./Newsletter";

const Hero = () => {
  return (
    <>
      <section className="grid items-center gap-10 py-10 lg:grid-cols-2 lg:py-16">
        <div>
          <span className="inline-block rounded-full bg-blue-100 px-4 py-1.5 text-sm font-bold text-blue-700">
            Sale up to 70%
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
            An industrial take on streetwear
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-7 text-gray-600">
            Anyone can beat you, but no one can beat your outfit as long as you
            wear Dine outfits.
          </p>
          <Link
            href="/allProducts"
            className="mt-8 inline-flex items-center rounded-full bg-gray-900 px-7 py-3 text-base font-medium text-white transition hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
          >
            <ShoppingCart className="mr-2 h-5 w-5" aria-hidden="true" /> Start shopping
          </Link>
          <ul className="mt-8 flex gap-3" aria-label="Featured brands">
            {[1, 2, 3, 4].map((n) => (
              <li key={n}>
                <Image
                  src={`/Featured${n}.webp`}
                  alt={`Featured brand ${n}`}
                  width={90}
                  height={90}
                  className="h-auto w-16 sm:w-20"
                />
              </li>
            ))}
          </ul>
        </div>
        <div className="mx-auto w-full max-w-xl">
          <Image
            className="rounded-full bg-pink-100"
            src="/header.webp"
            alt="Model wearing the new Dine Market collection"
            width={900}
            height={900}
            priority
          />
        </div>
      </section>
      <ProductCorousel />
      <ProductList />
      <SectionTwo />
      <Newslatter />
    </>
  );
};

export default Hero;
