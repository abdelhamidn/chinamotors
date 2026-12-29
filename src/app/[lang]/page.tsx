import Link from "next/link";
import { notFound } from "next/navigation";
import CarCard, { cardText, carName } from "@/components/car-card";
import HeroControls from "@/components/hero";
import Shot from "@/components/shot";
import Duel from "@/components/duel";
import { carsOf, chineseBrands, chineseCars, getCar, slim } from "@/lib/cars";
import { dh, fill, num } from "@/lib/format";
import { getDict, isLang } from "@/lib/i18n";

const FEATURED = ["byd/sealion-7", "xpeng/g6", "jetour/t2", "zeekr/x", "leapmotor/b10"];
const NEW = ["avatr/11", "geely/monjaro-phev", "denza/b5", "xpeng/l03", "lepas/l4", "jac/e30x", "gac/s7", "icaur/v27"];
const STEPS = [200000, 300000, 400000, 600000];

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const text = cardText(t);
  const pick = (ids: string[]) => ids.map((id) => slim(getCar(id)!));
  const budgets = [0, ...STEPS].map((min, i) => {
    const max = STEPS[i];
    const label = !min ? fill(t.home.under, { p: dh(max, lang) }) : !max ? fill(t.home.over, { p: dh(min, lang) }) : fill(t.home.between, { a: num(min, lang, 0), b: dh(max, lang) });
    const cars = chineseCars.filter((c) => c.p >= min && (!max || c.p < max));
    return { min, max, label, count: cars.length };
  });
  const most = Math.max(...budgets.map((b) => b.count));

  return (
    <>
      <div className="relative bg-night">
        <h1 className="wrap absolute inset-x-0 top-0 z-10 max-w-[80rem] pt-5 pe-44 text-lg font-medium text-white md:pt-10 md:text-2xl">{t.home.title}</h1>
        <HeroControls count={FEATURED.length} label={t.home.slides} prev={t.home.prev} next={t.home.next}>
          {pick(FEATURED).map((car, i) => (
            <article key={car.id} className="relative pt-[5.5rem] text-white md:flex md:h-[calc(100svh-4rem)] md:max-h-[60rem] md:min-h-[32rem] md:items-end md:pt-0">
              <Shot img={car.img} alt="" eager={i === 0} empty="" sizes="(max-width: 767px) 100vw, (max-aspect-ratio: 3/2) 150vh, 100vw" className="drift aspect-[4/3] !bg-night md:!absolute md:inset-0 md:aspect-auto" />
              <div className="absolute inset-0 hidden md:block bg-[linear-gradient(to_top,rgb(10_11_12/0.92)_0%,rgb(10_11_12/0.55)_38%,transparent_62%,transparent_78%,rgb(10_11_12/0.6)_100%)]" />
              <div className="wrap relative pt-6 pb-10 md:pt-0">
                <h2 className="text-[clamp(2.5rem,1.6rem+4.4vw,5rem)] leading-none font-semibold"><bdi>{carName(car)}</bdi></h2>
                <p className="num mt-3 text-xl">{fill(t.home.from, { p: dh(car.p, lang) })}</p>
                <dl className="num mt-5 flex flex-wrap gap-x-8 gap-y-2">
                  {([
                    [t.spec.hp, car.hp && `${num(car.hp, lang)} ${t.unit.hp}`],
                    [t.spec.acc, car.acc && `${num(car.acc, lang)} ${t.unit.s}`],
                    car.r ? [t.spec.range, `${num(car.r, lang)} ${t.unit.km}`] : [t.spec.vmax, car.vmax && `${num(car.vmax, lang)} ${t.unit.kmh}`],
                  ] as [string, string | undefined][]).filter(([, v]) => v).map(([k, v]) => (
                    <div key={k} className="flex flex-col-reverse">
                      <dt className="text-sm text-white/80">{k}</dt>
                      <dd className="text-xl font-semibold md:text-2xl">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={`/${lang}/models/${car.id}`} className="btn btn-red">{t.home.see}</Link>
                  <Link href={`/${lang}/compare?cars=${car.id}`} className="btn btn-glass">{t.home.duel}</Link>
                </div>
              </div>
            </article>
          ))}
        </HeroControls>
      </div>

      <section className="wrap band grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div>
          <h2 className="h2">{t.home.budgetTitle}</h2>
          <p className="mt-3 max-w-md text-steel">{fill(t.home.budgetText, { m: chineseCars.length, b: chineseBrands.length })}</p>
        </div>
        <ul className="bars-in border-t border-line">
          {budgets.map((b) => (
            <li key={b.min} className="border-b border-line">
              <Link href={`/${lang}/models?${new URLSearchParams({ ...(b.min && { min: String(b.min) }), ...(b.max && { max: String(b.max - 1) }) })}`} className="group grid min-h-16 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3">
                <span className="num text-lg font-medium group-hover:text-red">{b.label}</span>
                <span className="num text-steel">{fill(t.home.count, { n: b.count })}</span>
                <span className="col-span-2"><span className="bar best block" style={{ width: `${(b.count / most) * 100}%` }} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-mist">
        <div className="wrap band">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
            <h2 className="h2">{t.home.newTitle}</h2>
            <Link href={`/${lang}/models?o=recent`} className="more">{t.home.allModels}</Link>
          </div>
          <div className="mt-8 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {pick(NEW).map((car) => <div key={car.id} className="rise"><CarCard car={car} lang={lang} t={text} /></div>)}
          </div>
        </div>
      </section>

      <section className="bg-red text-white">
        <div className="wrap band">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
            <h2 className="h2">{fill(t.home.brandsTitle, { n: chineseBrands.length })}</h2>
            <Link href={`/${lang}/brands`} className="more hover:!text-white">{t.home.allBrands}</Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 border-s border-t border-white/30 sm:grid-cols-4 lg:grid-cols-7">
            {chineseBrands.map((b) => (
              <li key={b.id} className="border-e border-b border-white/30">
                <Link href={`/${lang}/brands/${b.id}`} className="flex h-full min-h-24 flex-col justify-between p-3 transition-colors hover:bg-white hover:text-red md:p-4">
                  <span className="text-lg leading-tight font-semibold" dir="ltr">{b.n}</span>
                  <span className="num text-sm">{fill(t.home.count, { n: carsOf(b.id).length })}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap band">
        <div className="grid gap-x-16 gap-y-4 lg:grid-cols-2">
          <h2 className="h2">{t.home.duelTitle}</h2>
          <p className="text-steel">{t.home.duelText}</p>
        </div>
        <Duel cars={pick(["byd/seal", "tesla/model-3"])} lang={lang} t={t} />
        <Link href={`/${lang}/compare?cars=byd/seal,tesla/model-3`} className="btn btn-red mt-8">{t.home.duelCta}</Link>
      </section>

      <section className="bg-night text-white">
        <div className="wrap band grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="h2">{t.home.oilTitle}</h2>
            <p className="mt-3 max-w-lg text-white/80">{t.home.oilText}</p>
            <Link href={`/${lang}/oil-change`} className="btn btn-glass mt-6">{t.home.oilCta}</Link>
          </div>
          <dl className="bars-in grid gap-5">
            {pick(["leapmotor/t03", "byd/seal-u-phev", "mg/mg3"]).map((car) => (
              <div key={car.id}>
                <dt className="flex justify-between gap-4"><span><bdi>{carName(car)}</bdi>, {t.energyShort[car.e]}</span></dt>
                <dd className="mt-1 flex items-center gap-3">
                  <span className="bar best block" style={{ width: `${car.svc.n[1] * 8}%` }} />
                  <span className="num text-2xl font-semibold">{car.svc.n[1]}</span>
                </dd>
              </div>
            ))}
            <p className="text-sm text-white/70">{t.oil.per100}. {t.oil.assume}</p>
          </dl>
        </div>
      </section>
    </>
  );
}
