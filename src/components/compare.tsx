"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import Bars from "./bars";
import Shot from "./shot";
import { carName } from "./car-card";
import { fill } from "@/lib/format";
import type { Dict, Lang } from "@/lib/i18n";
import { compareCars, type MetricText } from "@/lib/metrics";
import type { SlimCar } from "@/lib/types";

type Text = { c: Dict["compare"]; m: MetricText; noPhoto: string; see: string };
type Props = { cars: SlimCar[]; lang: Lang; t: Text };
const START = ["byd/seal", "tesla/model-3"];

/** The chosen cars live in the address, so every comparison has its own link. */
export default function Compare(props: Props) {
  const params = useSearchParams();
  return <CompareView {...props} ids={params.get("cars")?.split(",")} />;
}

export function CompareView({ cars, lang, t, ids = START }: Props & { ids?: string[] }) {
  const [copied, setCopied] = useState(false);
  const [third, setThird] = useState(false);
  const find = (id?: string) => cars.find((c) => c.id === id);
  const slots = [0, 1, 2].map((i) => find(ids[i]));
  const chosen = slots.filter((c): c is SlimCar => !!c);
  const count = slots[2] || third ? 3 : 2;

  const set = (i: number, id: string) => {
    const next = slots.map((c) => c?.id ?? "");
    next[i] = id;
    setCopied(false);
    history.replaceState(null, "", `?cars=${next.join(",").replace(/,+$/, "")}`);
  };

  const options = ([[true, t.c.chinese], [false, t.c.rivals]] as const).map(([cn, label]) =>
    [...new Set(cars.filter((c) => c.cn === cn).map((c) => c.bn))].map((bn) => (
      <optgroup key={bn} label={`${bn} (${label})`}>
        {cars.filter((c) => c.bn === bn).map((c) => <option key={c.id} value={c.id}>{carName(c)}</option>)}
      </optgroup>
    )),
  );

  return (
    <>
      <div className={`grid gap-4 ${count === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        {slots.slice(0, count).map((car, i) => (
          <div key={i} className="grid grid-cols-[7rem_1fr] items-center gap-x-4 sm:block">
            {car
              ? <Shot img={car.img} alt={carName(car)} empty={t.noPhoto} eager={i < 2} className="aspect-[3/2] rounded-md" sizes={count === 3 ? "(min-width:640px) 32vw, 112px" : "(min-width:1280px) 610px, (min-width:640px) 48vw, 112px"} />
              : <div className="shot aspect-[3/2] rounded-md" />}
            <div className="sm:mt-3">
              <label className="grid gap-1 text-sm text-steel">
                {fill(t.c.slot, { n: i + 1 })}
                <select className="field font-medium text-ink" value={car?.id ?? ""} onChange={(e) => set(i, e.target.value)}>
                  <option value="">{t.c.pick}</option>
                  {options}
                </select>
              </label>
              <div className="flex justify-between gap-3 text-sm">
                {car && <Link className="more" href={`/${lang}/models/${car.id}`}>{t.see}</Link>}
                {i === 2 && <button type="button" className="more" onClick={() => { setThird(false); set(2, ""); }}>{t.c.remove}</button>}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        {count === 2 && <button type="button" className="btn btn-line" onClick={() => setThird(true)}>{t.c.add}</button>}
        {chosen.length > 1 && (
          <button type="button" className="btn btn-line" onClick={() => navigator.clipboard.writeText(location.href).then(() => setCopied(true), () => {})}>
            <span aria-live="polite">{copied ? t.c.copied : t.c.share}</span>
          </button>
        )}
      </div>
      {chosen.length < 2 ? (
        <p className="py-16 text-lg">{t.c.none}</p>
      ) : (
        <div className="mt-12 grid gap-12">
          {compareCars(chosen, lang, t.m).map((g) => (
            <section key={g.key} className="border-t-2 border-ink pt-5">
              <h2 className="text-2xl font-semibold">{t.c.section[g.key]}</h2>
              <div className="mt-6 grid gap-x-14 gap-y-9 md:grid-cols-2">
                {g.metrics.map((m) => <Bars key={m.key} metric={m} best={t.c.best} />)}
              </div>
            </section>
          ))}
          <p className="text-sm text-steel">{t.c.noteCons} {t.m.oil.assume}</p>
        </div>
      )}
    </>
  );
}
