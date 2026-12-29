import fr from "@/dictionaries/fr";
import en from "@/dictionaries/en";
import ar from "@/dictionaries/ar";

export const LANGS = ["fr", "en", "ar"] as const;
export type Lang = (typeof LANGS)[number];
export type Dict = typeof fr;

const dicts: Record<Lang, Dict> = { fr, en, ar };

export const isLang = (value: string): value is Lang => (LANGS as readonly string[]).includes(value);
export const getDict = (lang: Lang) => dicts[lang];
export const dirOf = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");
export const langParams = () => LANGS.map((lang) => ({ lang }));

/** Canonical and hreflang links for a page that exists in the three languages. */
export function alternates(lang: Lang, path = "") {
  return {
    canonical: `/${lang}${path}`,
    languages: {
      ...Object.fromEntries(LANGS.map((l) => [l, `/${l}${path}`])),
      "x-default": `/fr${path}`,
    },
  };
}
