"use client";
import { useState } from "react";

const Newsletter = () => {
  const [done, setDone] = useState(false);
  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-title"
      className="my-16 rounded-3xl bg-gray-900 px-6 py-14 text-center text-white"
    >
      <h2 id="newsletter-title" className="text-3xl font-bold md:text-4xl">
        Subscribe to our newsletter
      </h2>
      <p className="mx-auto mt-3 max-w-md text-gray-300">
        New drops and promo offers, straight to your inbox.
      </p>
      {done ? (
        <p role="status" className="mt-6 font-medium text-green-300">
          Thanks! You&apos;re on the list.
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setDone(true);
          }}
          className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="nl-email" className="sr-only">
            Email address
          </label>
          <input
            id="nl-email"
            type="email"
            required
            placeholder="you@example.com"
            className="h-11 flex-1 rounded-full border-0 px-5 text-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-white"
          />
          <button
            type="submit"
            className="h-11 rounded-full bg-white px-6 font-semibold text-gray-900 transition hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900"
          >
            Subscribe
          </button>
        </form>
      )}
    </section>
  );
};

export default Newsletter;
