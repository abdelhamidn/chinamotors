const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Public address of the site, used for search engine links. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3000");
