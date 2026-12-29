import type { Metadata, Viewport } from "next";
import { Alexandria } from "next/font/google";
import { notFound } from "next/navigation";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { alternates, dirOf, getDict, isLang, langParams } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const alexandria = Alexandria({ subsets: ["latin"], variable: "--font-alexandria", display: "swap" });

export const dynamicParams = false;
export const generateStaticParams = langParams;
export const viewport: Viewport = { themeColor: "#ffffff" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: "%s | China Motors" },
    description: t.meta.description,
    alternates: alternates(lang),
    openGraph: { siteName: "China Motors", type: "website", locale: { fr: "fr_MA", en: "en_GB", ar: "ar_MA" }[lang] },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  return (
    <html lang={lang} dir={dirOf(lang)} className={alexandria.variable}>
      <body className="flex min-h-svh flex-col font-sans leading-relaxed antialiased">
        <a href="#main" className="btn btn-red sr-only z-50 focus:not-sr-only focus:fixed focus:start-3 focus:top-3">
          {t.nav.skip}
        </a>
        <Header lang={lang} t={t.nav} />
        <main id="main" className="grow">{children}</main>
        <Footer lang={lang} />
      </body>
    </html>
  );
}
