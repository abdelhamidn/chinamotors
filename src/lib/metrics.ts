import { dh, num } from "./format";
import type { Dict, Lang } from "./i18n";
import type { SlimCar } from "./types";

export type Row = { car: SlimCar; value?: number; text: string; best: boolean };
export type Metric = { key: string; label: string; rows: Row[] };
export type Group = { key: keyof Dict["compare"]["section"]; metrics: Metric[] };
export type MetricText = Pick<Dict, "spec" | "unit" | "oil" | "energyShort"> & { na: string; warranty: string };

const usesPower = (car: SlimCar) => car.e === "ev";

export function compareCars(cars: SlimCar[], lang: Lang, t: MetricText): Group[] {
  const n = (v: number) => num(v, lang);

  const metric = (
    key: string, label: string, get: (c: SlimCar) => number | undefined, show: (v: number, c: SlimCar) => string,
    lowerWins = false, rank = true,
  ): Metric => {
    const values = cars.map(get);
    const known = values.filter((v): v is number => v !== undefined);
    const top = lowerWins ? Math.min(...known) : Math.max(...known);
    // nothing to crown when a figure is missing or when everybody ties
    const decided = rank && known.length > 1 && known.some((v) => v !== known[0]);
    return {
      key, label,
      rows: cars.map((car, i) => {
        const value = values[i];
        return { car, value, text: value === undefined ? t.na : show(value, car), best: decided && value === top };
      }),
    };
  };

  const sameFuel = new Set(cars.map(usesPower)).size === 1 && cars.every((c) => usesPower(c) || !["phev", "reev"].includes(c.e));
  const span = (c: SlimCar) => (c.svc.n[0] === c.svc.n[1] ? n(c.svc.n[1]) : `${n(c.svc.n[0])}-${n(c.svc.n[1])}`);
  const groups: Group[] = [
    { key: "money", metrics: [metric("price", t.spec.price, (c) => c.p, (v) => dh(v, lang), true)] },
    {
      key: "perf",
      metrics: [
        metric("acc", t.spec.acc, (c) => c.acc, (v) => `${n(v)} ${t.unit.s}`, true),
        metric("vmax", t.spec.vmax, (c) => c.vmax, (v) => `${n(v)} ${t.unit.kmh}`),
        metric("hp", t.spec.hp, (c) => c.hp, (v) => `${n(v)} ${t.unit.hp}`),
        metric("nm", t.spec.nm, (c) => c.nm, (v) => `${n(v)} ${t.unit.nm}`),
      ],
    },
    {
      key: "energy",
      metrics: [
        metric("range", t.spec.range, (c) => c.r ?? (["petrol", "diesel", "hev"].includes(c.e) ? 0 : undefined), (v) => (v ? `${n(v)} ${t.unit.km}` : "0")),
        metric("cons", t.spec.cons, (c) => c.cons, (v, c) => `${n(v)} ${usesPower(c) ? t.unit.kwh100 : t.unit.l100}`, true, sameFuel),
      ],
    },
    {
      key: "space",
      metrics: [
        metric("boot", t.spec.boot, (c) => c.boot, (v) => `${n(v)} ${t.unit.l}`),
        metric("length", t.spec.length, (c) => c.L, (v) => `${n(v)} ${t.unit.cm}`, false, false),
        metric("weight", t.spec.weight, (c) => c.kg, (v) => `${n(v)} ${t.unit.kg}`, true),
      ],
    },
    {
      key: "care",
      metrics: [
        metric("oil", t.oil.per100, (c) => c.svc.n[1], (v, c) => (v ? span(c) : t.oil.none), true),
        metric("warranty", t.warranty, (c) => c.w?.[0], (v, c) => warrantyText(c.w!, lang, t)),
      ],
    },
  ];
  return groups
    .map((g) => ({ ...g, metrics: g.metrics.filter((m) => m.rows.some((r) => r.value)) }))
    .filter((g) => g.metrics.length);
}

export function warrantyText([years, km]: [number, number | null], lang: Lang, t: Pick<Dict, "unit">) {
  const span = lang === "ar" && years > 10 ? `${years} سنة` : t.unit.years.replace("{n}", String(years));
  if (!km) return span;
  return km < 0 ? `${span}, ${t.unit.unlimited}` : `${span} ${t.unit.or} ${num(km, lang, 0)} ${t.unit.km}`;
}
