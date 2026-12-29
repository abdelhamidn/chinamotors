import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Shot from "@/components/shot";
import { carName } from "@/components/car-card";
import { carsOf, chineseBrands, rivalBrands, slim, type Brand } from "@/lib/cars";
import { dh, fill, num } from "@/lib/format";
import { alternates, getDict, isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/brands">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return { title: t.brands.title, description: fill(t.brands.text, { n: chineseBrands.length }), alternates: alternates(lang, "/brands") };
}

export default async function Brands({ params }: PageProps<"/[lang]/brands">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const grid = (list: Brand[], first = false) => (
    <div className="mt-6 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((b, i) => {
        const range = carsOf(b.id).map(slim);
        const face = range.filter((c) => c.img).sort((a, z) => z.p - a.p)[0] ?? range[0];
        const low = Math.min(...range.map((c) => c.p));
        const high = Math.max(...range.map((c) => c.p));
        return (
          <Link key={b.id} href={`/${lang}/brands/${b.id}`} className="card group block" prefetch={false}>
            <Shot img={face.img} alt={carName(face)} empty={t.car.noPhoto} eager={first && i === 0} className="aspect-[2/1] rounded-md" sizes="(min-width:1280px) 400px, (min-width:1024px) 31vw, (min-width:640px) 46vw, 92vw" />
            <h3 className="mt-3 text-2xl font-semibold group-hover:text-red"><bdi>{b.n}</bdi></h3>
            <p className="num">{range.length === 1 ? t.brands.one : fill(t.brands.models, { n: range.length })}, {low === high ? dh(low, lang) : fill(t.brands.range, { a: num(low, lang), b: dh(high, lang) })}</p>
            {b.dist && <p className="text-sm text-steel">{t.brands.importer} <bdi>{b.dist}</bdi></p>}
          </Link>
        );
      })}
    </div>
  );
  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="h1">{t.brands.title}</h1>
      <p className="mt-3 max-w-2xl text-steel">{fill(t.brands.text, { n: chineseBrands.length })}</p>
      <h2 className="h2 mt-10">{t.brands.chinese}</h2>
      {grid(chineseBrands, true)}
      <h2 className="h2 mt-20">{t.brands.rivals}</h2>
      {grid(rivalBrands)}
    </div>
  );
}
