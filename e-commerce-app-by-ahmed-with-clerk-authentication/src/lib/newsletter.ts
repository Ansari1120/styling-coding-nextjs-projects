import { createHash, randomBytes, timingSafeEqual } from "crypto";
import { SITE_NAME, SITE_URL } from "./seo";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const subscriberId = (email: string) =>
  `subscriber-${createHash("sha256").update(email).digest("hex").slice(0, 32)}`;

export const newToken = () => randomBytes(24).toString("hex");

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function unsubscribeUrl(id: string, token: string) {
  return `${SITE_URL}/api/newsletter/unsubscribe?id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`;
}

export function welcomeEmail(unsubUrl: string) {
  const name = esc(SITE_NAME);
  return `<!doctype html><html><body style="margin:0;background:#f3f4f6;font-family:Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;padding:32px">
<tr><td style="font-size:24px;font-weight:700;color:#111827">${name}</td></tr>
<tr><td style="padding-top:16px;font-size:16px;line-height:24px;color:#374151">Welcome! You're on the list. We'll send you new drops and promo offers, and nothing more than that.</td></tr>
<tr><td style="padding-top:24px"><a href="${SITE_URL}" style="display:inline-block;background:#111827;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600">Shop now</a></td></tr>
<tr><td style="padding-top:28px;font-size:12px;color:#6b7280">Don't want these emails? <a href="${esc(unsubUrl)}" style="color:#6b7280">Unsubscribe</a>.</td></tr>
</table></td></tr></table></body></html>`;
}

/** Returns true only if a provider accepted the message. Never logs keys. */
export async function sendWelcomeEmail(to: string, unsubUrl: string): Promise<boolean> {
  return sendEmail(to, `Welcome to ${SITE_NAME}`, welcomeEmail(unsubUrl), { "List-Unsubscribe": `<${unsubUrl}>` });
}

let smtpTransport: any = null;

/** Sends one email through the first configured provider (SMTP, Brevo API, Resend). */
export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  headers: Record<string, string> = {}
): Promise<boolean> {
  const smtpHost = process.env.SMTP_HOST;
  const brevo = process.env.BREVO_API_KEY;
  const resend = process.env.RESEND_API_KEY;
  try {
    // 1) SMTP (e.g. Brevo SMTP relay): works with the SMTP key, no REST API key needed.
    if (smtpHost && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const from = process.env.NEWSLETTER_FROM_EMAIL;
      if (!from) {
        console.error("[newsletter] NEWSLETTER_FROM_EMAIL is not set; cannot send via SMTP");
        return false;
      }
      if (!smtpTransport) {
        const nodemailer = (await import("nodemailer")).default;
        const port = Number(process.env.SMTP_PORT || 587);
        smtpTransport = nodemailer.createTransport({
          host: smtpHost,
          port,
          secure: port === 465,
          pool: true,
          maxConnections: 3,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        });
      }
      await smtpTransport.sendMail({
        from: { name: process.env.NEWSLETTER_FROM_NAME || SITE_NAME, address: from },
        to,
        subject,
        html,
        headers,
      });
      return true;
    }
    // 2) Brevo REST API (needs an API key starting xkeysib-, not the SMTP key)
    if (brevo) {
      const email = process.env.NEWSLETTER_FROM_EMAIL;
      if (!email) {
        console.error("[newsletter] NEWSLETTER_FROM_EMAIL is not set; cannot send via Brevo");
        return false;
      }
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": brevo, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          sender: { name: process.env.NEWSLETTER_FROM_NAME || SITE_NAME, email },
          to: [{ email: to }],
          subject,
          htmlContent: html,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        console.error(`[newsletter] Brevo error ${res.status}: ${body?.message || "unknown"}`);
        return false;
      }
      return true;
    }
    if (resend) {
      const from = process.env.NEWSLETTER_FROM_EMAIL || "onboarding@resend.dev";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resend}`, "content-type": "application/json" },
        body: JSON.stringify({
          from: `${process.env.NEWSLETTER_FROM_NAME || SITE_NAME} <${from}>`,
          to: [to],
          subject,
          html,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        console.error(`[newsletter] Resend error ${res.status}: ${body?.message || "unknown"}`);
        return false;
      }
      return true;
    }
    console.error(
      "[newsletter] no email provider configured: set SMTP_HOST, SMTP_USER, SMTP_PASS and NEWSLETTER_FROM_EMAIL (or BREVO_API_KEY / RESEND_API_KEY) in the Production environment, then redeploy"
    );
  } catch (e) {
    console.error("[newsletter] send failed:", (e as Error).message);
  }
  return false;
}

// ---------------------------------------------------------------------------
// Weekly "new arrivals" digest
// ---------------------------------------------------------------------------

export type DigestProduct = {
  id: string;
  name: string;
  price: number;
  salePrice?: number | null;
  type?: string | null;
  image?: string | null;
};

const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

export function digestEmail(products: DigestProduct[], unsubUrl: string) {
  const name = esc(SITE_NAME);
  const cell = (p: DigestProduct) => {
    const onSale = typeof p.salePrice === "number" && p.salePrice > 0 && p.salePrice < p.price;
    const img = p.image ? `${p.image}${p.image.includes("?") ? "&" : "?"}w=520&h=650&fit=crop&auto=format` : "";
    const url = `${SITE_URL}/allProducts/${encodeURIComponent(p.id)}`;
    return `<td width="50%" valign="top" style="padding:8px">
<a href="${url}" style="text-decoration:none;color:#111827">
${img ? `<img src="${esc(img)}" width="260" alt="${esc(p.name)}" style="display:block;width:100%;height:auto;border-radius:12px;background:#f3f4f6">` : ""}
<div style="padding-top:8px;font-size:15px;font-weight:600">${esc(p.name)}</div>
${p.type ? `<div style="font-size:13px;color:#6b7280;text-transform:capitalize">${esc(p.type)}</div>` : ""}
<div style="font-size:15px;font-weight:700;padding-top:2px">${onSale ? `${money(p.salePrice as number)} <span style="font-weight:400;color:#9ca3af;text-decoration:line-through">${money(p.price)}</span>` : money(p.price)}</div>
</a></td>`;
  };
  const rows: string[] = [];
  for (let i = 0; i < products.length; i += 2) {
    rows.push(`<tr>${cell(products[i])}${products[i + 1] ? cell(products[i + 1]) : "<td></td>"}</tr>`);
  }
  return `<!doctype html><html><body style="margin:0;background:#f3f4f6;font-family:Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:16px;padding:28px">
<tr><td style="font-size:24px;font-weight:700;color:#111827">${name}</td></tr>
<tr><td style="padding-top:12px;font-size:20px;font-weight:700;color:#111827">New this week</td></tr>
<tr><td style="padding-top:4px;font-size:15px;line-height:22px;color:#374151">${products.length} new ${products.length === 1 ? "arrival" : "arrivals"} just landed.</td></tr>
<tr><td style="padding-top:16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.join("")}</table></td></tr>
<tr><td align="center" style="padding-top:20px"><a href="${SITE_URL}/allProducts" style="display:inline-block;background:#111827;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600">Shop all</a></td></tr>
<tr><td style="padding-top:28px;font-size:12px;color:#6b7280">You get this because you subscribed to ${name}. <a href="${esc(unsubUrl)}" style="color:#6b7280">Unsubscribe</a>.</td></tr>
</table></td></tr></table></body></html>`;
}
