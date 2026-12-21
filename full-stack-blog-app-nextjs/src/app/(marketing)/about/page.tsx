import { BookOpen, Gauge, ShieldCheck, Sparkles } from "lucide-react";
import PageHero from "@/app/components/site/PageHero";
import { CONTACT_EMAIL, pageMeta } from "@/app/components/site/meta";

export const metadata = pageMeta(
  "About",
  "Learn about Blogista, an independent, focused blogging platform built with Next.js, MongoDB and NextAuth.",
  "/about"
);

const VALUES = [
  { icon: Sparkles, title: "Simplicity", text: "Fewer buttons, less clutter. The editor gets out of the way so the writing comes first." },
  { icon: BookOpen, title: "Readability", text: "Clean typography and generous spacing make articles a pleasure to read on any screen." },
  { icon: ShieldCheck, title: "Respect for privacy", text: "No ads and no tracking cookies. We collect only what the service needs to work." },
  { icon: Gauge, title: "Speed", text: "Server-rendered public pages that load quickly and work well on every device." },
];

export default function AboutPage() {
  return (
    <main id="main">
      <PageHero
        eyebrow="About Blogista"
        title="A quieter place to write and share"
        lead="Blogista is a focused blogging platform for people who want to publish their ideas without the noise."
      />
      <div className="mx-auto w-full max-w-5xl space-y-16 px-4 py-14 sm:px-6">
        <section className="mx-auto max-w-3xl" aria-labelledby="story">
          <h2 id="story" className="text-2xl font-semibold">Our story and mission</h2>
          <div className="mt-4 space-y-4 leading-relaxed text-muted-foreground">
            <p>
              Blogista began as a hands-on project to build the kind of blogging tool we wanted to use:
              quick to start, pleasant to write in, and easy to share. Many platforms bury writers in
              settings, widgets and distractions.
            </p>
            <p>
              Our mission is simple: make it easy to write, publish and share, and give readers a clean,
              fast place to enjoy what gets published.
            </p>
          </div>
        </section>

        <section aria-labelledby="values">
          <h2 id="values" className="text-2xl font-semibold">What we value</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="surface p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-3xl" aria-labelledby="built">
          <h2 id="built" className="text-2xl font-semibold">How Blogista is built</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Blogista is a full-stack web app. It uses <strong className="text-foreground">Next.js</strong> for
            fast, server-rendered pages, <strong className="text-foreground">MongoDB</strong> to store accounts and
            posts, and <strong className="text-foreground">NextAuth</strong> for secure sign-in with email or
            GitHub, Google and Facebook. Styling uses Tailwind CSS, and images are handled through Cloudinary.
          </p>
        </section>

        <section className="surface mx-auto max-w-3xl p-6 sm:p-8" aria-labelledby="who">
          <h2 id="who" className="text-2xl font-semibold">Who is behind it</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Blogista is an independent project by Ahmed Ali Ansari. It is not backed by a company or a team,
            just one developer who cares about good writing tools. Feedback is welcome at{" "}
            <a className="font-medium text-primary underline-offset-4 hover:underline" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
