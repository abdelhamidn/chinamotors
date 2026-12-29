import Link from "next/link";
import { getDict, type Lang } from "@/lib/i18n";

export default function Footer({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const cols: [string, [string, string][]][] = [
    [t.footer.explore, [["/models", t.nav.models], ["/brands", t.nav.brands], ["/compare", t.nav.compare]]],
    [t.footer.info, [["/oil-change", t.nav.service], ["/about", t.about.title]]],
  ];
  return (
    <footer className="bg-night text-white">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="text-xl font-semibold">China Motors</p>
          <p className="mt-2 max-w-sm text-white/75">{t.footer.tag}</p>
        </div>
        {cols.map(([title, links]) => (
          <div key={title}>
            <h2 className="font-semibold">{title}</h2>
            <ul className="mt-2">
              {links.map(([href, label]) => (
                <li key={href}>
                  <Link href={`/${lang}${href}`} className="flex min-h-11 items-center text-white/75 hover:text-white">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="wrap border-t border-white/15 py-6 text-sm text-white/65">{t.footer.note}</p>
    </footer>
  );
}
