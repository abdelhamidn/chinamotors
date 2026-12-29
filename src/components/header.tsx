"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Dict, Lang } from "@/lib/i18n";

const LANGS: [Lang, string, string][] = [["fr", "FR", "Français"], ["en", "EN", "English"], ["ar", "ع", "العربية"]];

export default function Header({ lang, t }: { lang: Lang; t: Dict["nav"] }) {
  const path = usePathname();
  const rest = path.replace(/^\/(fr|en|ar)/, "");
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path; // moving to another page closes the menu
  const links = [
    ["/models", t.models],
    ["/brands", t.brands],
    ["/compare", t.compare],
    ["/oil-change", t.service],
  ];
  const active = (href: string) => rest.startsWith(href);

  const languages = (
    <ul className="flex gap-1" aria-label={t.language}>
      {LANGS.map(([code, short, full]) => (
        <li key={code}>
          {/* a full page load: the <html> language and direction change */}
          <a
            href={`/${code}${rest}`}
            hrefLang={code}
            lang={code}
            title={full}
            aria-current={code === lang ? "true" : undefined}
            onClick={(e) => {
              document.cookie = `lang=${code};path=/;max-age=31536000;samesite=lax`;
              if (location.search) {
                e.preventDefault();
                location.assign(`/${code}${rest}${location.search}`);
              }
            }}
            className={`grid size-11 place-items-center rounded-md text-sm font-medium ${code === lang ? "bg-ink text-white" : "hover:bg-mist"}`}
          >
            {short}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href={`/${lang}`} className="text-lg font-semibold tracking-tight whitespace-nowrap" dir="ltr">
          China Motors
        </Link>
        <nav className="hidden md:block">
          <ul className="flex gap-1">
            {links.map(([href, label]) => (
              <li key={href}>
                <Link
                  href={`/${lang}${href}`}
                  aria-current={active(href) ? "page" : undefined}
                  className={`flex min-h-11 items-center px-3 font-medium underline-offset-8 hover:underline ${active(href) ? "text-red underline decoration-2" : ""}`}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden md:block">{languages}</div>
        <button
          type="button"
          className="-me-2 flex min-h-11 items-center px-2 font-medium md:hidden"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpenOn(open ? null : path)}
        >
          {open ? t.close : t.menu}
        </button>
      </div>
      {open && (
        <nav id="menu" className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto bg-white md:hidden">
          <ul className="wrap pt-4">
            {links.map(([href, label]) => (
              <li key={href} className="border-b border-line">
                <Link href={`/${lang}${href}`} className="block py-4 text-2xl font-medium" onClick={() => setOpenOn(null)}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="wrap py-6">{languages}</div>
        </nav>
      )}
    </header>
  );
}
