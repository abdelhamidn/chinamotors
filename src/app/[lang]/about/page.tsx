import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { carName } from "@/components/car-card";
import { cars, getBrand, photos, service } from "@/lib/cars";
import { alternates, getDict, isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return { title: t.about.title, description: t.about.text, alternates: alternates(lang, "/about") };
}

export default async function About({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang).about;
  return (
    <div className="wrap grid gap-14 py-10 md:py-14">
      <div>
        <h1 className="h1">{t.title}</h1>
        <p className="mt-3 max-w-2xl text-lg text-steel">{t.text}</p>
      </div>
      <section className="grid gap-x-16 gap-y-4 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-2xl font-semibold">{t.dataTitle}</h2>
        <ul className="grid gap-3">{t.data.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <section className="grid gap-x-16 gap-y-4 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-2xl font-semibold">{t.serviceTitle}</h2>
        <ul className="grid gap-2">
          {Object.values(service.sources).map(([name, url]) => <li key={url}><a className="underline underline-offset-4 hover:text-red" href={url} target="_blank" rel="noopener"><bdi>{name}</bdi></a></li>)}
        </ul>
      </section>
      <section>
        <h2 className="text-2xl font-semibold">{t.photosTitle}</h2>
        <p className="mt-2 max-w-2xl text-steel">{t.photosText}</p>
        <ul className="mt-5 gap-x-10 text-sm md:columns-2 lg:columns-3">
          {cars.filter((c) => photos[c.id]).map((c) => {
            const p = photos[c.id];
            return (
              <li key={c.id} className="break-inside-avoid py-1.5" dir="ltr">
                <span className="font-medium">{carName({ bn: getBrand(c.b)!.n, n: c.n })}</span>:{" "}
                <a className="underline underline-offset-2 hover:text-red" href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.p.replace(/ /g, "_"))}`} target="_blank" rel="noopener">{p.a}</a>,{" "}
                {p.lu ? <a className="hover:text-red" href={p.lu} target="_blank" rel="noopener license">{p.l}</a> : p.l}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
