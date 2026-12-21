# Orders, Sales & AI

## How orders reach Sanity
1. Cart → `POST /api/stripe-session` (Clerk-authenticated). The server looks up each product's **real price** in Sanity by `id`; client prices are ignored. It checks stock, stores `clerkUserId` in session metadata, enables promo codes, and redirects to `/success?session_id=…` or `/cancel`.
2. After payment Stripe calls `POST /api/stripe-webhook` (signature verified with `STRIPE_WEBHOOK_SECRET`).
3. On `checkout.session.completed` the handler writes an `order` document (`_id = order-<session id>`, idempotent), decrements `stock` on each product (never below zero, only once per order) and deletes the buyer's rows in the Postgres `add` table.

## Stripe webhook setup
Stripe Dashboard → Developers → Webhooks → Add endpoint: `https://<your-domain>/api/stripe-webhook`, event `checkout.session.completed`. Copy the signing secret into `STRIPE_WEBHOOK_SECRET`. For local testing: `stripe listen --forward-to localhost:3000/api/stripe-webhook`.

## Sanity Studio (`/studio`)
- **Store desk**: Orders (All, Paid/To ship, Shipped, Delivered, Refunded), Products (All, Low stock, Out of stock), Categories.
- **Sales tool** (top bar): revenue, order count, AOV, 30‑day revenue bars, orders by status, top 5 products, revenue by category, low stock, newest 10 orders. Revenue counts paid/processing/shipped/delivered orders.
- **Order actions**: "Mark as shipped" (optional tracking number) and "Refund (mark only)" – these only change `status`; refund money in the Stripe Dashboard.
- **Product fields**: `stock`, `lowStockThreshold` (default 5), `description`, `salePrice` (optional; when set and lower than the price it is shown as the sale price and is what checkout charges). Products without `stock` are treated as unlimited. Product action "AI: generate description" calls the Clerk‑protected `/api/ai/describe`.

## Deploying the Studio schema
The Studio is embedded at `/studio`, so redeploying on Vercel updates it. Optionally run `npx sanity schema deploy`. Create a Sanity API token with **Editor** rights (sanity.io/manage → API → Tokens) for `SANITY_API_WRITE_TOKEN`.

## AI assistant (NVIDIA NIM, Nemotron Ultra)
`/api/ai/chat` (public, rate‑limited 15/min/IP) answers using the live Sanity catalogue. Set `NVIDIA_API_KEY` (optional `NVIDIA_MODEL`, default `nvidia/llama-3.1-nemotron-ultra-253b-v1`). Without the key the chat bubble is hidden.

## Environment variables
See `.env.example`: Clerk keys, `NEXT_PUBLIC_SANITY_PROJECT_ID/DATASET`, `SANITY_API_WRITE_TOKEN`, `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_SITE_URL`, `NVIDIA_API_KEY`, `NVIDIA_MODEL`, `POSTGRES_URL`.
