import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Catalog, { CatalogView } from "@/components/catalog";
import { cardText } from "@/components/car-card";
import { cars, slim } from "@/lib/cars";
import { alternates, getDict, isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/models">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return { title: t.models.title, description: t.models.text, alternates: alternates(lang, "/models") };
}

export default async function Models({ params }: PageProps<"/[lang]/models">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const props = { cars: cars.map(slim), lang, t: { card: cardText(t), m: t.models, energy: t.energyShort, body: t.body } };
  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="h1">{t.models.title}</h1>
      <p className="mt-3 mb-8 max-w-2xl text-steel">{t.models.text}</p>
      <Suspense fallback={<CatalogView {...props} />}><Catalog {...props} /></Suspense>
    </div>
  );
}
