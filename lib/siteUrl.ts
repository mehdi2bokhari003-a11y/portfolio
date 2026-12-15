/**
 * Absolute URL of the site, used everywhere an absolute address is needed
 * (metadataBase / Open Graph, sitemap, robots, JSON-LD).
 *
 * 1. NEXT_PUBLIC_SITE_URL (set in Vercel for Production and Preview, e.g. https://novaline-studio.vercel.app)
 * 2. otherwise Vercel's production domain (VERCEL_PROJECT_PRODUCTION_URL, set automatically by Vercel)
 * 3. otherwise http://localhost:3000 (local development)
 */
const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const siteUrl = (
  fromEnv
    ? fromEnv
    : process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"
).replace(/\/$/, "");
