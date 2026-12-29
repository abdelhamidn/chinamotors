import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CarCard, { cardText } from "@/components/car-card";
import { brands, carsOf, getBrand, slim } from "@/lib/cars";
import { dh, fill, num } from "@/lib/format";
import { alternates, getDict, isLang } from "@/lib/i18n";

type Props = PageProps<"/[lang]/brands/[brand]">;
export const dynamicParams = false;
export const generateStaticParams = () => brands.map((b) => ({ brand: b.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, brand: id } = await params;
  const brand = getBrand(id);
  if (!isLang(lang) || !brand) return {};
  return { title: brand.n, description: fill(getDict(lang).brands.desc, { b: brand.n, n: carsOf(id).length }), alternates: alternates(lang, `/brands/${id}`) };
}

export default async function BrandPage({ params }: Props) {
  const { lang, brand: id } = await params;
  const brand = getBrand(id);
  if (!isLang(lang) || !brand) notFound();
  const t = getDict(lang);
  const range = carsOf(id).sort((a, b) => a.p - b.p).map(slim);
  const low = range[0].p;
  const high = range[range.length - 1].p;
  return (
    <>
      <div className="bg-red text-white">
        <div className="wrap flex flex-wrap items-end justify-between gap-6 py-12 md:py-20">
          <div>
            <h1 className="text-[clamp(3rem,2rem+6vw,7rem)] leading-none font-semibold" dir="ltr">{brand.n}</h1>
            <p className="num mt-5 text-lg">{range.length === 1 ? t.brands.one : fill(t.brands.models, { n: range.length })}, {low === high ? dh(low, lang) : fill(t.brands.range, { a: num(low, lang), b: dh(high, lang) })}</p>
            {brand.dist && <p className="text-white/85">{t.brands.importer} <bdi>{brand.dist}</bdi></p>}
          </div>
          <a href={brand.site} target="_blank" rel="noopener" className="btn btn-glass">{brand.importer ? t.brands.visitImporter : brand.global ? t.brands.visitGlobal : t.brands.visit}</a>
        </div>
      </div>
      <section className="wrap band">
        <h2 className="h2">{fill(t.brands.rangeTitle, { b: brand.n })}</h2>
        <div className="mt-8 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {range.map((car, i) => <CarCard key={car.id} car={car} lang={lang} t={cardText(t)} eager={i === 0} morph />)}
        </div>
      </section>
    </>
  );
}
