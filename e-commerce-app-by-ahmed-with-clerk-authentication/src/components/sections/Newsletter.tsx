"use client";
import { FormEvent, useState } from "react";

type State = { kind: "idle" | "sending" | "ok" | "error"; msg?: string };

const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [state, setState] = useState<State>({ kind: "idle" });
  const sending = state.kind === "sending";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, website, source: "home" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setState({ kind: "error", msg: data.error || "Something went wrong. Please try again." });
        return;
      }
      setEmail("");
      setState({
        kind: "ok",
        msg: data.emailed
          ? "You're on the list. Check your inbox for a welcome email."
          : "You're on the list.",
      });
    } catch {
      setState({ kind: "error", msg: "Network error. Please try again." });
    }
  }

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
      <form onSubmit={onSubmit} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
        <label htmlFor="nl-email" className="sr-only">
          Email address
        </label>
        <input
          id="nl-email"
          type="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={sending}
          placeholder="you@example.com"
          className="h-11 flex-1 rounded-full border-0 px-5 text-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-60"
        />
        <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={sending}
          className="h-11 rounded-full bg-white px-6 font-semibold text-gray-900 transition hover:bg-gray-200 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900"
        >
          {sending ? "Subscribing…" : "Subscribe"}
        </button>
      </form>
      {state.kind === "ok" && (
        <p role="status" className="mt-4 font-medium text-green-300">
          {state.msg}
        </p>
      )}
      {state.kind === "error" && (
        <p role="alert" className="mt-4 font-medium text-red-300">
          {state.msg}
        </p>
      )}
    </section>
  );
};

export default Newsletter;
