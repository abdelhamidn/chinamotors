import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cars, getBrand, service, serviceOf } from "@/lib/cars";
import { dh, fill, num } from "@/lib/format";
import { alternates, getDict, isLang } from "@/lib/i18n";
import type { Energy } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/oil-change">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return { title: t.service.title, description: t.service.text, alternates: alternates(lang, "/oil-change") };
}

export default async function OilChange({ params }: PageProps<"/[lang]/oil-change">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const sources = service.sources as unknown as Record<string, [string, string]>;
  const rows = service.rules
    .filter((r) => cars.some((c) => c.b === r.b && r.e.includes(c.e)))
    .map((r) => ({ ...r, name: getBrand(r.b)!.n, svc: serviceOf(cars.find((c) => c.b === r.b && r.e.includes(c.e))!) }))
    .sort((a, b) => a.svc.n[1] - b.svc.n[1] || a.svc.n[0] - b.svc.n[0]);
  const energies = (e: string[]) => e.map((x) => t.energyShort[x as Energy]).join(", ");
  const facts: [string, string][] = [
    [`${service.minutes.join("-")} ${t.unit.min}`, t.service.facts.time],
    [`${num(service.cost[0], lang)}-${dh(service.cost[1], lang)}`, t.service.facts.cost],
    [`${num(service.general.km[0], lang)}-${num(service.general.km[1], lang)} ${t.unit.km}`, t.service.facts.interval],
  ];
  return (
    <>
      <div className="bg-night text-white">
        <div className="wrap py-12 md:py-20">
          <h1 className="h1 max-w-3xl">{t.service.title}</h1>
          <p className="mt-4 max-w-xl text-lg text-white/80">{t.service.text}</p>
          <dl className="num mt-10 grid gap-8 md:grid-cols-3">
            {facts.map(([v, k]) => <div key={k} className="flex flex-col-reverse justify-end"><dt className="mt-1 text-white/75">{k}</dt><dd className="text-3xl font-semibold lg:text-4xl"><bdi>{v}</bdi></dd></div>)}
          </dl>
        </div>
      </div>
      <section className="wrap band">
        <h2 className="h2">{t.service.chartTitle}</h2>
        <p className="mt-2 text-steel">{t.service.chartNote}</p>
        <ul className="bars-in mt-8 grid gap-x-14 gap-y-4 md:grid-cols-2">
          <li className="md:col-span-2"><span className="flex justify-between gap-4 font-medium"><span>{t.service.evRow}</span><span className="text-xl font-semibold text-red">0</span></span><span className="block h-[0.7rem] bg-mist" /></li>
          {rows.map((r) => (
            <li key={r.b + r.e}>
              <span className="num flex justify-between gap-4"><span><bdi className="font-medium">{r.name}</bdi> <span className="text-sm text-steel">{energies(r.e)}</span></span><span className="font-semibold" dir="ltr">{r.svc.n[0] === r.svc.n[1] ? r.svc.n[1] : `${r.svc.n[0]}-${r.svc.n[1]}`}</span></span>
              <span className="mt-1 block bg-mist"><span className="bar best block" style={{ width: `${r.svc.n[1] * 10}%` }} /></span>
            </li>
          ))}
        </ul>
      </section>
      <section className="bg-mist">
        <div className="wrap band">
          <h2 className="h2">{t.service.tableTitle}</h2>
          <ul className="mt-6 border-t border-ink/70">
            {rows.map((r) => (
              <li key={r.b + r.e} className="num grid gap-x-6 border-b border-[#d3d6d8] py-3.5 md:grid-cols-[1.4fr_1.6fr_2fr]">
                <span><bdi className="font-semibold">{r.name}</bdi> <span className="text-sm text-steel">{energies(r.e)}</span></span>
                <span>{fill(t.oil.every, { km: `${r.km[0] === r.km[1] ? num(r.km[0], lang) : r.km.map((k) => num(k, lang)).join("-")} ${t.unit.km}`, mo: r.mo })}</span>
                <a className="text-sm text-steel underline underline-offset-4 hover:text-red" href={sources[r.s][1]} target="_blank" rel="noopener"><bdi>{sources[r.s][0]}</bdi></a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-steel">{t.oil.foreign}</p>
        </div>
      </section>
      <section className="wrap band grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_2fr]">
        <h2 className="h2">{t.service.tipsTitle}</h2>
        <ul className="border-t border-line text-lg">{t.service.tips.map((tip) => <li key={tip} className="border-b border-line py-4">{tip}</li>)}</ul>
      </section>
    </>
  );
}
