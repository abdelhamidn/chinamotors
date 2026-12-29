"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import CarCard, { carName, type CardText } from "./car-card";
import { dh, fill } from "@/lib/format";
import type { Dict, Lang } from "@/lib/i18n";
import type { Body, Energy, SlimCar } from "@/lib/types";

type Text = { card: CardText; m: Dict["models"]; energy: Dict["energyShort"]; body: Dict["body"] };
type Props = { cars: SlimCar[]; lang: Lang; t: Text };

const ENERGIES: Energy[] = ["petrol", "diesel", "hev", "phev", "reev", "ev"];
const BODIES: Body[] = ["suv", "sedan", "city", "pickup", "mpv", "roadster"];
const PAGE = 18;
const LIMIT = 1000000;

const SORTS: Record<string, (a: SlimCar, b: SlimCar) => number> = {
  cheap: (a, b) => a.p - b.p,
  dear: (a, b) => b.p - a.p,
  fast: (a, b) => (a.acc ?? 99) - (b.acc ?? 99),
  far: (a, b) => (b.r ?? 0) - (a.r ?? 0),
  recent: (a, b) => (b.y ?? 0) - (a.y ?? 0) || a.p - b.p,
};

/** The address bar holds the filters, so a filtered list can be shared or bookmarked. */
export default function Catalog(props: Props) {
  const params = useSearchParams();
  return <CatalogView {...props} params={new URLSearchParams(params)} />;
}

export function CatalogView({ cars, lang, t, params }: Props & { params?: URLSearchParams }) {
  const q = params ?? new URLSearchParams();
  const get = (key: string) => q.get(key) ?? "";
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState(false);

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(q);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key === "from") next.delete("b");
    setShown(PAGE);
    history.replaceState(null, "", next.size ? `?${next}` : location.pathname);
  };

  const from = get("from") || "cn";
  const energies = get("e").split(",").filter(Boolean);
  const min = Number(get("min")) || 0;
  const max = Number(get("max")) || Infinity;
  const words = get("q").toLowerCase().split(/\s+/).filter(Boolean);
  const sort = SORTS[get("o")] ? get("o") : "cheap";
  const inOrigin = cars.filter((c) => from === "all" || c.cn === (from === "cn"));
  const brands = [...new Map(inOrigin.map((c) => [c.b, c.bn])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const list = inOrigin
    .filter(
      (c) =>
        c.p >= min && c.p <= max &&
        (!energies.length || energies.includes(c.e)) &&
        (!get("t") || c.t === get("t")) &&
        (!get("b") || c.b === get("b")) &&
        words.every((w) => carName(c).toLowerCase().includes(w)),
    )
    .sort(SORTS[sort]);
  const filtered = ["from", "e", "min", "max", "t", "b", "q"].some((k) => get(k));

  const pill = (on: boolean) =>
    `min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${on ? "border-ink bg-ink text-white" : "border-[#a9aeb2] bg-white hover:border-ink"}`;
  const reset = (
    <button type="button" className="more" onClick={() => { setShown(PAGE); history.replaceState(null, "", location.pathname); }}>
      {t.m.reset}
    </button>
  );

  return (
    <div className="grid items-start gap-x-10 gap-y-6 lg:grid-cols-[17rem_1fr]">
      <button type="button" className="btn btn-line lg:hidden" aria-expanded={open} aria-controls="filters" onClick={() => setOpen(!open)}>
        {t.m.filters}
      </button>
      <form id="filters" className={`${open ? "grid" : "hidden"} gap-6 lg:sticky lg:top-24 lg:grid lg:max-h-[calc(100svh-7rem)] lg:overflow-y-auto lg:p-1`} onSubmit={(e) => e.preventDefault()}>
        <label className="grid gap-1.5 font-medium">
          {t.m.search}
          <input type="search" className="field font-normal" value={get("q")} onChange={(e) => set("q", e.target.value)} placeholder="Seal, Tiggo, Jolion" />
        </label>
        <fieldset>
          <legend className="font-medium">{t.m.origin}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {([["cn", t.m.chinese], ["west", t.m.rivals], ["all", t.m.all]] as const).map(([key, label]) => (
              <button key={key} type="button" aria-pressed={from === key} className={pill(from === key)} onClick={() => set("from", key === "cn" ? "" : key)}>{label}</button>
            ))}
          </div>
        </fieldset>
        <label className="grid gap-1.5 font-medium">
          <span className="flex flex-wrap justify-between gap-x-3">
            {t.m.budget}
            <output className="num text-red">{max === Infinity ? t.m.noLimit : dh(max === Infinity ? 0 : max + (max % 10 === 9 ? 1 : 0), lang)}</output>
          </span>
          <input type="range" min={150000} max={LIMIT} step={10000} value={Math.min(max, LIMIT)} className="h-11 w-full accent-red" onChange={(e) => set("max", Number(e.target.value) >= LIMIT ? "" : e.target.value)} />
        </label>
        <fieldset>
          <legend className="font-medium">{t.m.energy}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {ENERGIES.map((e) => {
              const on = energies.includes(e);
              return <button key={e} type="button" aria-pressed={on} className={pill(on)} onClick={() => set("e", (on ? energies.filter((x) => x !== e) : [...energies, e]).join(","))}>{t.energy[e]}</button>;
            })}
          </div>
        </fieldset>
        <label className="grid gap-1.5 font-medium">
          {t.m.body}
          <select className="field font-normal" value={get("t")} onChange={(e) => set("t", e.target.value)}>
            <option value="">{t.m.all}</option>
            {BODIES.map((b) => <option key={b} value={b}>{t.body[b]}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 font-medium">
          {t.m.brand}
          <select className="field font-normal" value={get("b")} onChange={(e) => set("b", e.target.value)}>
            <option value="">{t.m.all}</option>
            {brands.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
      </form>

      <section aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line pb-4">
          <p className="num text-lg font-semibold">{list.length === 1 ? t.m.one : fill(t.m.results, { n: list.length })}</p>
          {filtered && reset}
          <label className="flex items-center gap-2 text-sm font-medium">
            {t.m.sort}
            <select className="field !w-auto font-normal" value={sort} onChange={(e) => set("o", e.target.value === "cheap" ? "" : e.target.value)}>
              {(["cheap", "dear", "fast", "far", "recent"] as const).map((k) => <option key={k} value={k}>{t.m[k]}</option>)}
            </select>
          </label>
        </div>
        {list.length ? (
          <div className="mt-6 grid gap-x-5 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
            {list.slice(0, shown).map((car, i) => <CarCard key={car.id} car={car} lang={lang} t={t.card} eager={i === 0} morph />)}
          </div>
        ) : (
          <p className="py-16 text-lg">{t.m.none}</p>
        )}
        {list.length > shown && (
          <button type="button" className="btn btn-line mt-10 w-full" onClick={() => setShown(shown + PAGE)}>{t.m.more}</button>
        )}
      </section>
    </div>
  );
}
