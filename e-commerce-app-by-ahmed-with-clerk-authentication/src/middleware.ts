import { authMiddleware } from "@clerk/nextjs";

// Catalogue, auth pages, the cart, checkout, checkout result pages, SEO files, the public
// AI chat and the Stripe webhook are public so guests can shop. The cart and checkout API
// routes identify the shopper themselves (Clerk user or guest cookie, see lib/cartOwner).
// /studio and /api/ai/describe stay protected.
export default authMiddleware({
  publicRoutes: [
    "/",
    "/allProducts(.*)",
    "/category(.*)",
    "/search(.*)",
    "/success",
    "/cancel",
    "/userCart",
    "/wishlist",
    "/api/add",
    "/api/stripe-session",
    "/api/guest",
    "/api/newsletter(.*)",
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
