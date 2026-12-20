import Image from "next/image";
import Link from "next/link";
import p4 from "../../../public/p4.webp";

const points = [
  { t: "Quality materials", d: "Natural, durable fabrics chosen to feel good and last season after season." },
  { t: "Ethically crafted", d: "Made in small workshops by people who are paid fairly for their skill." },
  { t: "Timeless design", d: "Clean silhouettes and versatile colours that pair with everything you own." },
  { t: "Easy returns", d: "Not the right fit? Send it back — shopping should be risk free." },
];

const SectionTwo = () => (
  <section id="why-us" aria-labelledby="why-title" className="py-16">
    <h2
      id="why-title"
      className="max-w-2xl text-3xl font-extrabold tracking-tight text-gray-900 md:text-5xl"
    >
      Timeless essentials, made to last
    </h2>
    <div className="mt-10 grid items-center gap-10 lg:grid-cols-2">
      <dl className="grid gap-8 sm:grid-cols-2">
        {points.map((p) => (
          <div key={p.t}>
            <dt className="text-lg font-semibold text-gray-900">{p.t}</dt>
            <dd className="mt-2 text-gray-600">{p.d}</dd>
          </div>
        ))}
      </dl>
      <div className="grid items-center gap-6 sm:grid-cols-2">
        <Image
          src={p4}
          alt="Model wearing a Dine Market piece"
          className="h-auto w-full rounded-2xl object-cover"
          sizes="(min-width:1024px) 20vw, 50vw"
        />
        <div>
          <p className="text-gray-600">
            Each piece is crafted with unmatched attention to detail. The
            natural colour is the actual colour of the fibre — undyed and 100%
            traceable.
          </p>
          <Link
            href="/allProducts"
            className="mt-5 inline-block rounded-full bg-gray-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
          >
            See all products
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default SectionTwo;
