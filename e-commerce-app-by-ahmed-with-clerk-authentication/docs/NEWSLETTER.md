# Newsletter setup

`POST /api/newsletter` stores each subscriber in Sanity (`subscriber` doc, id = hash of the email, so it is idempotent) and sends a welcome email.
`GET /api/newsletter/unsubscribe?id=...&token=...` marks the subscriber unsubscribed.
Without an email key the subscriber is still stored and the API returns `{ ok: true, emailed: false }`; the UI then only says "You're on the list."

## Brevo (free, 300 emails/day, no domain needed)
1. Create a free account at brevo.com.
2. Senders, Domains & Dedicated IPs -> Senders -> add the sender email and verify it (click the link Brevo emails you).
3. SMTP & API -> API Keys -> create an API key.
4. In Vercel (Production) set, then redeploy:
   - Recommended (SMTP): `SMTP_HOST` (smtp-relay.brevo.com), `SMTP_PORT` (587), `SMTP_USER` (the SMTP login Brevo shows), `SMTP_PASS` (the SMTP key, starts `xsmtpsib-`)
   - Or REST instead of SMTP: `BREVO_API_KEY` (an API key starting `xkeysib-`, not the SMTP key)
   - `NEWSLETTER_FROM_EMAIL` – the verified sender email
   - `NEWSLETTER_FROM_NAME` – display name (defaults to the store name)
   - `NEXT_PUBLIC_SITE_URL` – e.g. `https://your-site.vercel.app` (used for the unsubscribe link)
   - `SANITY_API_WRITE_TOKEN` (or `SANITY_ACCESS_TOKEN`) – needs write access to store subscribers

## Optional fallback: Resend
Used only if `BREVO_API_KEY` is absent: set `RESEND_API_KEY` (and `NEWSLETTER_FROM_EMAIL`, default `onboarding@resend.dev`). Without a verified domain Resend delivers only to the account owner's own address.

## Weekly new-arrivals digest

`vercel.json` schedules `GET /api/cron/weekly-digest` every Monday 09:00 UTC (Vercel Cron). It emails subscribers the products
created in Sanity since the last digest (max 8, in stock only) and sends nothing when there are none. Set `CRON_SECRET`
in Vercel (Production): Vercel sends it as `Authorization: Bearer <secret>` and the route rejects anything else.

Test one address without affecting the schedule:

```
curl -H "Authorization: Bearer $CRON_SECRET" "https://<site>/api/cron/weekly-digest?to=you@example.com&days=60"
```
Add `&dry=1` to only preview. Cron jobs only run on the Production deployment.
