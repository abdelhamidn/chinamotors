import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Compare, { CompareView } from "@/components/compare";
import { carName } from "@/components/car-card";
import { brands, cars, getCar, slim } from "@/lib/cars";
import { alternates, getDict, isLang } from "@/lib/i18n";

const POPULAR = [
  ["byd/seal", "tesla/model-3", "mercedes/cla-ev"],
  ["chery/tiggo-7-pro-phev", "peugeot/3008"],
  ["geely/ex2", "renault/5-e-tech", "dacia/spring"],
  ["mg/zs-hev", "renault/captur-e-tech"],
  ["deepal/s07", "audi/q3"],
  ["xpeng/g6", "tesla/model-y"],
  ["gwm/haval-h6", "ford/territory"],
  ["changan/cs35", "dacia/duster"],
];

export async function generateMetadata({ params }: PageProps<"/[lang]/compare">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return { title: t.compare.title, description: t.home.duelText, alternates: alternates(lang, "/compare") };
}

export default async function ComparePage({ params }: PageProps<"/[lang]/compare">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const order = new Map(brands.map((b, i) => [b.id, i]));
  const list = cars.map(slim).sort((a, b) => order.get(a.b)! - order.get(b.b)!);
  const props = {
    cars: list, lang,
    t: { c: t.compare, m: { spec: t.spec, unit: t.unit, oil: t.oil, energyShort: t.energyShort, na: t.car.na, warranty: t.compare.warranty }, noPhoto: t.car.noPhoto, see: t.home.see },
  };
  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="h1">{t.compare.title}</h1>
      <p className="mt-2 mb-8 text-steel">{t.compare.text}</p>
      <Suspense fallback={<CompareView {...props} />}><Compare {...props} /></Suspense>
      <section className="mt-16">
        <h2 className="h2">{t.compare.popular}</h2>
        <ul className="mt-5 grid border-t border-line md:grid-cols-2 md:gap-x-14">
          {POPULAR.map((ids) => (
            <li key={ids.join()} className="border-b border-line">
              <Link href={`/${lang}/compare?cars=${ids.join(",")}`} className="block py-4 font-medium hover:text-red">
                {ids.map((id) => carName(slim(getCar(id)!))).map((x, i) => <span key={x}>{i > 0 && " / "}<bdi>{x}</bdi></span>)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
