/** The public address, used in canonical links, the sitemap and share images. Set NEXT_PUBLIC_SITE_URL to the real domain before going live. */
export const SITE = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");
