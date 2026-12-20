import { authMiddleware } from "@clerk/nextjs";

// Catalogue, auth pages, checkout result pages, SEO files, the public AI chat and the
// Stripe webhook are public. /userCart, /studio, /api/add, /api/stripe-session and
// /api/ai/describe stay protected (and the API routes re-check auth themselves).
export default authMiddleware({
  publicRoutes: [
    "/",
    "/allProducts(.*)",
    "/category(.*)",
    "/search(.*)",
    "/success",
    "/cancel",
    "/sign-in(.*)",
    "/sign-up(.*)",
    "/api/stripe-webhook",
    "/api/ai/chat",
    "/api/ai/chat(.*)",
    "/sitemap.xml",
    "/robots.txt",
  ],
});

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
