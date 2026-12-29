import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import CarCard, { cardText, carName, morphName } from "@/components/car-card";
import Duel from "@/components/duel";
import Shot from "@/components/shot";
import { cars, carsOf, closestRivals, getBrand, getCar, officialUrl, photos, service, serviceOf, slim } from "@/lib/cars";
import { dh, fill, num } from "@/lib/format";
import { alternates, getDict, isLang } from "@/lib/i18n";
import { warrantyText } from "@/lib/metrics";
import { photoSet } from "@/lib/photo";
import { SITE_URL } from "@/lib/site";

type Props = PageProps<"/[lang]/models/[brand]/[model]">;

export const dynamicParams = false;
export const generateStaticParams = () => cars.map((c) => ({ brand: c.b, model: c.id.split("/")[1] }));

async function load(params: Props["params"]) {
  const { lang, brand, model } = await params;
  const car = getCar(`${brand}/${model}`);
  if (!isLang(lang) || !car) notFound();
  return { lang, car, brand: getBrand(brand)!, t: getDict(lang) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, car, brand, t } = await load(params);
  const name = carName({ bn: brand.n, n: car.n });
  const photo = photos[car.id];
  return {
    title: `${name}, ${dh(car.p, lang)}`,
    description: fill(t.car.summary, { name, body: t.body[car.t], energy: t.energy[car.e], p: dh(car.p, lang) }),
    alternates: alternates(lang, `/models/${car.id}`),
    openGraph: photo && { images: [photoSet(photo.u, photo.w).src] },
  };
}

export default async function CarPage({ params }: Props) {
  const { lang, car, brand, t } = await load(params);
  const me = slim(car);
  const name = carName(me);
  const photo = photos[car.id];
  const official = officialUrl(car);
  const svc = serviceOf(car);
  const [rival, ...others] = closestRivals(car, 4).map(slim);
  const siblings = carsOf(car.b).filter((c) => c.id !== car.id).slice(0, 4).map(slim);
  const n = (v: number | undefined, unit: string) => (v === undefined ? undefined : `${num(v, lang)} ${unit}`);
  const u = t.unit;
  const source = svc.s && (service.sources as unknown as Record<string, [string, string]>)[svc.s];

  const key = [
    [t.spec.hp, n(car.hp, u.hp)],
    [t.spec.acc, n(car.acc, u.s)],
    car.r ? [t.spec.range, n(car.r, u.km)] : [t.spec.vmax, n(car.vmax, u.kmh)],
    [t.spec.boot, n(car.boot, u.l)],
  ].filter(([, v]) => v);

  const groups: [string, [string, string | undefined][]][] = [
    [t.car.perf, [
      [t.spec.hp, n(car.hp, u.hp)], [t.spec.nm, n(car.nm, u.nm)], [t.spec.acc, n(car.acc, u.s)], [t.spec.vmax, n(car.vmax, u.kmh)],
      [t.spec.drive, car.awd ? t.spec.awd : t.spec.fwd], [t.spec.cv, n(car.cv, u.cv)],
    ]],
    [t.car.energy, [
      [t.models.energy, t.energy[car.e]], [t.spec.range, n(car.r, u.km)], [t.spec.rangeCity, n(car.rc, u.km)], [t.spec.bat, n(car.bat, u.kwh)],
      [t.spec.fast, car.fast && `${parseInt(car.fast) * 60 + Number(car.fast.split("h")[1])} ${u.min}`],
      [t.spec.cons, n(car.cons, car.e === "ev" ? u.kwh100 : u.l100)], [t.spec.tank, n(car.tank, u.l)],
    ]],
    [t.car.size, [
      [t.spec.length, n(car.L, u.cm)], [t.spec.width, n(car.W, u.cm)], [t.spec.height, n(car.H, u.cm)], [t.spec.wheelbase, n(car.wb, u.cm)],
      [t.spec.boot, n(car.boot, u.l)], [t.spec.seats, car.seats?.toString()], [t.spec.weight, n(car.kg, u.kg)],
    ]],
    [t.car.warranty, [
      [t.spec.vehicle, car.w && warrantyText(car.w, lang, t)], [t.spec.battery, car.wb8 && warrantyText(car.wb8, lang, t)], [t.spec.year, car.y?.toString()],
    ]],
  ];

  const ld = {
    "@context": "https://schema.org", "@type": "Car", name, brand: { "@type": "Brand", name: brand.n }, url: `${SITE_URL}/${lang}/models/${car.id}`,
    ...(photo && !photo.u.startsWith("/") && { image: photo.u }), ...(car.y && { vehicleModelDate: String(car.y) }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="lg:grid lg:min-h-[36rem] lg:grid-cols-[1.65fr_1fr]">
        <figure className="relative">
          <ViewTransition name={morphName(car.id)} share="morph" default="none">
            <Shot img={me.img} alt={name} empty={t.car.noPhoto} eager sizes="(min-width:1024px) 62vw, 100vw" className="aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto lg:h-full" />
          </ViewTransition>
          {photo && (
            <figcaption className="absolute start-0 bottom-0 max-w-full truncate bg-black/65 px-2 py-0.5 text-xs text-white" dir="ltr">
              <a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photo.p.replace(/ /g, "_"))}`} rel="noopener" target="_blank">{photo.a}, {photo.l}</a>
            </figcaption>
          )}
        </figure>
        <div className="flex flex-col justify-center px-[clamp(1rem,4vw,2.5rem)] py-8 lg:max-w-[34rem]">
          <Link href={`/${lang}/brands/${brand.id}`} className="more self-start text-steel"><bdi>{brand.n}</bdi></Link>
          <h1 className="h1"><bdi>{name}</bdi></h1>
          <p className="mt-1 text-steel">{t.body[car.t]}, {t.energy[car.e]}</p>
          <p className="mt-5"><span className="block text-sm text-steel">{t.car.from}</span><strong className="num text-3xl font-semibold text-red">{dh(car.p, lang)}</strong></p>
          <dl className="num mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5">
            {key.map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse justify-end"><dt className="text-sm text-steel">{k}</dt><dd className="text-xl font-semibold">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-6 grid gap-3">
            <a href={official.url} target="_blank" rel="noopener" className="btn btn-red">{brand.importer ? t.brands.visitImporter : brand.global ? t.brands.visitGlobal : fill(t.car.official, { b: brand.n })}</a>
            <Link href={`/${lang}/compare?cars=${car.id},${rival.id}`} className="btn btn-line">{t.car.compare}</Link>
          </div>
          <p className="mt-3 text-sm text-steel">{t.car.officialNote}</p>
        </div>
      </div>

      <section className="wrap band grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_2fr]">
        <h2 className="h2">{t.car.versions}</h2>
        <div>
          <ul className="border-t border-line">
            {car.v.map((v, i) => (
              <li key={v.n + i} className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-line py-3.5">
                <span className="font-medium" dir="ltr">{v.n}</span>
                <span className="num"><strong className="font-semibold">{dh(v.p, lang)}</strong>{v.l && v.l > v.p && <span className="ms-3 text-sm text-steel">{fill(t.car.promo, { p: dh(v.l, lang) })}</span>}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-steel">{t.car.priceNote}</p>
        </div>
      </section>

      <section className="bg-mist">
        <div className="wrap band">
          <h2 className="h2">{t.car.specs}</h2>
          <p className="mt-2 text-steel">{t.car.specsNote}</p>
          <div className="mt-8 grid gap-x-14 gap-y-10 md:grid-cols-2">
            {groups.map(([title, rows]) => (
              <div key={title}>
                <h3 className="text-xl font-semibold">{title}</h3>
                <dl className="num mt-3 border-t border-ink/70">
                  {rows.filter(([k, v]) => v || k === t.spec.acc || k === t.spec.hp || k === t.spec.vehicle).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-6 border-b border-[#d3d6d8] py-2.5"><dt className="text-steel">{k}</dt><dd className="text-end font-medium">{v ?? t.car.na}</dd></div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-night text-white">
        <div className="wrap band grid items-center gap-x-16 gap-y-8 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="h2">{t.oil.title}</h2>
            <p className="num mt-4 text-6xl font-semibold md:text-7xl">{svc.n[0] === svc.n[1] ? svc.n[1] : <span dir="ltr">{svc.n[0]}-{svc.n[1]}</span>}</p>
            <p className="mt-2 text-white/80">{t.oil.per100}</p>
          </div>
          {svc.oil ? (
            <div>
              <dl className="num grid gap-x-10 gap-y-6 sm:grid-cols-3">
                {[
                  [t.oil.interval, fill(t.oil.every, { km: `${svc.km![0] === svc.km![1] ? num(svc.km![0], lang) : `${num(svc.km![0], lang)}-${num(svc.km![1], lang)}`} ${u.km}`, mo: svc.mo! })],
                  [t.oil.time, fill(t.oil.timeValue, { a: service.minutes[0], b: service.minutes[1] })],
                  [t.oil.cost, fill(t.oil.costValue, { a: num(service.cost[0], lang), b: dh(service.cost[1], lang) })],
                ].map(([k, v]) => <div key={k}><dt className="text-sm text-white/70">{k}</dt><dd className="mt-1 text-lg font-medium">{v}</dd></div>)}
              </dl>
              <p className="mt-6 max-w-2xl text-sm text-white/75">
                {svc.general ? t.oil.general : svc.ma ? t.oil.local : t.oil.foreign} {t.oil.assume}{" "}
                {source && <>{t.oil.source} <a className="underline underline-offset-4 hover:text-white" href={source[1]} target="_blank" rel="noopener"><bdi>{source[0]}</bdi></a></>}
              </p>
            </div>
          ) : (
            <p className="max-w-lg text-xl">{t.oil.none}. {t.oil.noneText}</p>
          )}
        </div>
      </section>

      <section className="wrap band">
        <h2 className="h2">{t.car.rivals}</h2>
        <p className="mt-2 text-steel">{t.car.rivalsText}</p>
        <Duel cars={[me, rival]} lang={lang} t={t} />
        <Link href={`/${lang}/compare?cars=${car.id},${rival.id}`} className="btn btn-red mt-8">{t.home.duelCta}</Link>
        <div className="mt-12 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((c) => <CarCard key={c.id} car={c} lang={lang} t={cardText(t)} />)}
        </div>
      </section>

      {siblings.length > 0 && (
        <section className="wrap pb-20">
          <h2 className="h2">{fill(t.car.similar, { b: brand.n })}</h2>
          <div className="mt-6 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {siblings.map((c) => <CarCard key={c.id} car={c} lang={lang} t={cardText(t)} />)}
          </div>
        </section>
      )}
    </>
  );
}
