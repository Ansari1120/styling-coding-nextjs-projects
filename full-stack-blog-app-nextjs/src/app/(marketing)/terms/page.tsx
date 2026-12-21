import LegalPage from "@/app/components/site/LegalPage";
import { CONTACT_EMAIL, pageMeta } from "@/app/components/site/meta";

export const metadata = pageMeta(
  "Terms of Service",
  "The rules for using Blogista: accounts, acceptable use, your content and more.",
  "/terms"
);

const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      lead="The simple ground rules for using Blogista. By using the service you agree to them."
      updated="21 December 2026"
      sections={[
        {
          id: "accounts",
          title: "Accounts and eligibility",
          body: (
            <p>
              You must be at least 13 years old to use Blogista, and old enough under applicable law to
              enter into these terms. Give accurate information, keep your sign-in details secure, and
              tell us if you think your account has been misused. You are responsible for activity under
              your account.
            </p>
          ),
        },
        {
          id: "use",
          title: "Acceptable use",
          body: (
            <>
              <p>Please do not use Blogista to:</p>
              <ul>
                <li>break the law or infringe someone else&apos;s rights;</li>
                <li>publish hateful, harassing, defamatory or sexually exploitative content;</li>
                <li>spam, scam or mislead other people;</li>
                <li>distribute malware or attempt to disrupt, probe or gain unauthorised access to the service;</li>
                <li>scrape the service in a way that degrades it for others.</li>
              </ul>
            </>
          ),
        },
        {
          id: "content",
          title: "Your content",
          body: (
            <p>
              You own what you write and upload. By publishing it on Blogista you give us a worldwide,
              non-exclusive, royalty-free licence to host, display and distribute it as part of the
              service (including public pages and the RSS feed). This licence ends when you delete the
              content, apart from reasonable caches and backups. You are responsible for your content and
              confirm that you have the right to publish it.
            </p>
          ),
        },
        {
          id: "moderation",
          title: "Moderation and termination",
          body: (
            <p>
              We may remove content or suspend or close accounts that break these terms or put the
              service or others at risk. You can stop using Blogista at any time and ask us to delete
              your account by emailing {mail}.
            </p>
          ),
        },
        {
          id: "third-parties",
          title: "Third-party services",
          body: (
            <p>
              Blogista works with services such as GitHub, Google, Facebook, Cloudinary, MongoDB Atlas and
              Vercel. Your use of those services is governed by their own terms and policies, and we are
              not responsible for them.
            </p>
          ),
        },
        {
          id: "warranties",
          title: "Disclaimer of warranties",
          body: (
            <p>
              Blogista is an independent project provided “as is” and “as available”, without warranties
              of any kind, express or implied. We do not promise the service will be uninterrupted,
              error-free or that content will never be lost, so please keep your own copy of anything
              important.
            </p>
          ),
        },
        {
          id: "liability",
          title: "Limitation of liability",
          body: (
            <p>
              To the extent permitted by applicable law, we are not liable for indirect, incidental or
              consequential damages, or for loss of data, profits or goodwill, arising from your use of
              the service. Nothing in these terms limits liability that cannot be limited by law.
            </p>
          ),
        },
        {
          id: "changes",
          title: "Changes to these terms",
          body: (
            <p>
              We may update these terms from time to time. The “Last updated” date shows the latest
              version. If you keep using Blogista after a change, you accept the updated terms.
            </p>
          ),
        },
        {
          id: "contact",
          title: "Contact",
          body: <p>Questions about these terms? Email {mail}.</p>,
        },
      ]}
    />
  );
}
