import { Mail, Clock } from "lucide-react";
import PageHero from "@/app/components/site/PageHero";
import { CONTACT_EMAIL, pageMeta } from "@/app/components/site/meta";

export const metadata = pageMeta(
  "Contact",
  "Get in touch with the Blogista team for questions, feedback or data requests.",
  "/contact"
);

export default function ContactPage() {
  return (
    <main id="main">
      <PageHero
        title="Get in touch"
        lead="Questions, feedback, a bug report or a privacy request? We'd love to hear from you."
      />
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <div className="surface p-6 sm:p-10">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Mail className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold">Email us</h2>
              <p className="mt-1 break-words text-muted-foreground">
                <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-primary underline-offset-4 hover:underline">
                  {CONTACT_EMAIL}
                </a>
              </p>
            </div>
          </div>
          <div className="mt-6">
            <a href={`mailto:${CONTACT_EMAIL}?subject=Blogista`} className="btn btn-primary w-full sm:w-auto">
              <Mail className="h-4 w-4" aria-hidden /> Send an email
            </a>
          </div>
          <div className="mt-8 flex items-start gap-3 border-t pt-6 text-sm text-muted-foreground">
            <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p>
              Blogista is an independent project, so we usually reply within a few days. For account
              deletion or data requests, write from the email address on your account.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
