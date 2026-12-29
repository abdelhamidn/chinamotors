import type { MetadataRoute } from "next";
import { brands, cars } from "@/lib/cars";
import { LANGS } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/models", "/brands", "/compare", "/oil-change", "/about", ...brands.map((b) => `/brands/${b.id}`), ...cars.map((c) => `/models/${c.id}`)];
  return paths.flatMap((path) =>
    LANGS.map((lang) => ({
      url: `${SITE_URL}/${lang}${path}`,
      alternates: { languages: Object.fromEntries(LANGS.map((l) => [l, `${SITE_URL}/${l}${path}`])) },
    })),
  );
}
