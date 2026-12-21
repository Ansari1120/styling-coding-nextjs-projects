import LegalPage from "@/app/components/site/LegalPage";
import { CONTACT_EMAIL, pageMeta } from "@/app/components/site/meta";

export const metadata = pageMeta(
  "Privacy Policy",
  "What Blogista collects, why, how long we keep it, and the choices you have.",
  "/privacy"
);

const mail = (
  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
);

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      lead="Plain-language details about the data Blogista handles and why. We don't sell your data and we don't run ads."
      updated="21 December 2026"
      sections={[
        {
          id: "overview",
          title: "Who we are",
          body: (
            <p>
              Blogista is an independent blogging project run by Ahmed Ali Ansari. This policy explains
              what personal data the service handles. If you have questions, write to {mail}.
            </p>
          ),
        },
        {
          id: "collect",
          title: "What we collect",
          body: (
            <>
              <ul>
                <li>
                  <strong>Account details:</strong> your name and email address when you register.
                </li>
                <li>
                  <strong>Password:</strong> if you sign in with email, your password is stored only as a
                  one-way hash. We cannot read it.
                </li>
                <li>
                  <strong>Social sign-in:</strong> if you sign in with GitHub, Google or Facebook, we
                  receive the profile name, email address and avatar that provider shares with us.
                </li>
                <li>
                  <strong>Your content:</strong> the posts, comments and likes you publish, and images you
                  upload (images are stored with Cloudinary).
                </li>
                <li>
                  <strong>Session cookies:</strong> strictly necessary cookies set by NextAuth to keep you
                  signed in. We do not use advertising or tracking cookies.
                </li>
                <li>
                  <strong>Server logs:</strong> our host, Vercel, keeps standard request logs (such as IP
                  address, browser type and requested page) for security and reliability.
                </li>
                <li>
                  <strong>Guest sessions:</strong> continuing as a guest stores no personal data.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "use",
          title: "How we use it and why",
          body: (
            <>
              <p>We use your data to:</p>
              <ul>
                <li>create and secure your account and keep you signed in;</li>
                <li>show the posts, comments and likes you and others publish;</li>
                <li>keep the service running, prevent abuse and fix problems;</li>
                <li>reply when you contact us.</li>
              </ul>
              <p>
                In plain terms, our legal bases are: it is needed to provide the service you asked for
                (performing our agreement with you), it serves our legitimate interest in running a secure
                service, and, where required, you have given consent, which you can withdraw at any time.
              </p>
            </>
          ),
        },
        {
          id: "processors",
          title: "Where data is stored and who processes it",
          body: (
            <>
              <p>We rely on a few service providers to run Blogista:</p>
              <ul>
                <li>
                  <strong>MongoDB Atlas</strong> stores account and content data.
                </li>
                <li>
                  <strong>Vercel</strong> hosts the application and serves its pages.
                </li>
                <li>
                  <strong>Cloudinary</strong> stores uploaded images.
                </li>
                <li>
                  <strong>GitHub, Google and Facebook</strong> authenticate you if you choose to sign in
                  with them.
                </li>
                <li>
                  <strong>NVIDIA (optional AI writing assistant):</strong> if the assistant is enabled and
                  you choose to use it, the text you submit to it is sent to this third-party AI provider
                  to generate a response. Nothing is sent unless you use the feature.
                </li>
              </ul>
              <p>
                Posts you publish are public by design and can be read, indexed by search engines and
                included in our RSS feed.
              </p>
            </>
          ),
        },
        {
          id: "sharing",
          title: "No selling, no ads",
          body: (
            <p>
              We do not sell or rent your personal data and we do not show advertising. We share data only
              with the providers listed above, and only as needed to operate the service, or if the law
              requires it.
            </p>
          ),
        },
        {
          id: "retention",
          title: "How long we keep data",
          body: (
            <p>
              We keep your account and content while your account is active. If you ask us to delete your
              account, we remove your personal data and content within a reasonable time, except where we
              must keep something to meet a legal obligation. Server logs are kept by our host for a short
              period under its own retention rules.
            </p>
          ),
        },
        {
          id: "rights",
          title: "Your rights",
          body: (
            <>
              <p>You can ask us to:</p>
              <ul>
                <li>give you a copy of the personal data we hold about you (access);</li>
                <li>correct anything that is wrong (correction);</li>
                <li>delete your account and data (deletion);</li>
                <li>stop processing your data in a particular way, where the law gives you that right.</li>
              </ul>
              <p>
                Email {mail} from the address on your account and we will respond, usually within a few
                days. Depending on where you live, you may also be able to complain to your local data
                protection authority.
              </p>
            </>
          ),
        },
        {
          id: "children",
          title: "Children",
          body: (
            <p>
              Blogista is not intended for children under 13. We do not knowingly collect data from them.
              If you believe a child has given us personal data, contact us and we will delete it.
            </p>
          ),
        },
        {
          id: "security",
          title: "Security",
          body: (
            <p>
              We use passwords hashed at rest, encrypted connections (HTTPS) and access-controlled
              services to protect your data. No system is perfectly secure, so we cannot guarantee
              absolute security, but we work to protect what you entrust to us.
            </p>
          ),
        },
        {
          id: "changes",
          title: "Changes to this policy",
          body: (
            <p>
              We may update this policy as the service changes. We will change the “Last updated” date
              above, and for significant changes we will make a reasonable effort to let you know.
            </p>
          ),
        },
        {
          id: "contact",
          title: "Contact",
          body: (
            <p>
              Questions or requests about your privacy? Email {mail}.
            </p>
          ),
        },
      ]}
    />
  );
}
