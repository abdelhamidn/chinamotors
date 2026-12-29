import type { Lang } from "./i18n";

const locale: Record<Lang, string> = { fr: "fr-FR", en: "en-GB", ar: "ar-MA" };
const cache = new Map<string, Intl.NumberFormat>();

export function num(value: number, lang: Lang, digits = 1) {
  const key = `${lang}${digits}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale[lang], { maximumFractionDigits: digits, numberingSystem: "latn" });
    cache.set(key, f);
  }
  return f.format(value);
}

export const currency = (lang: Lang) => (lang === "ar" ? "درهم" : "DH");
export const dh = (value: number, lang: Lang) => `${num(value, lang, 0)}\u00a0${currency(lang)}`;

/** Fills {name} placeholders. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
