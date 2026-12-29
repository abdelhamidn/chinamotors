import "server-only";
import carsJson from "@/data/cars.json";
import brandsJson from "@/data/brands.json";
import photosJson from "@/data/photos.json";
import serviceJson from "@/data/service.json";
import type { Car, Photo, Service, SlimCar } from "./types";

export type Brand = {
  id: string;
  n: string;
  cn?: boolean;
  dist?: string;
  site: string;
  base?: string;
  /** the link is the manufacturer's world site, not a Moroccan one */
  global?: boolean;
  importer?: boolean;
  m?: Record<string, string>;
};

export const brands = brandsJson as unknown as Brand[];
export const cars = carsJson as unknown as Car[];
export const photos = photosJson as Record<string, Photo>;
export const service = serviceJson;

const brandById = new Map(brands.map((b) => [b.id, b]));
const carById = new Map(cars.map((c) => [c.id, c]));

export const getBrand = (id: string) => brandById.get(id);
export const getCar = (id: string) => carById.get(id);
export const carsOf = (brand: string) => cars.filter((c) => c.b === brand);
export const chineseBrands = brands.filter((b) => b.cn);
export const rivalBrands = brands.filter((b) => !b.cn);
export const isChinese = (car: Car) => !!brandById.get(car.b)?.cn;
export const chineseCars = cars.filter(isChinese);

/** The model page on the brand's own site, or its home page when there is none. */
export function officialUrl(car: Car) {
  const brand = brandById.get(car.b)!;
  const slug = brand.m?.[car.id.split("/")[1]];
  return { url: slug ? (brand.base ?? brand.site) + slug : brand.site, exact: !!slug };
}

const KM_PER_YEAR = 20000;

export function serviceOf(car: Car): Service {
  if (car.e === "ev") return { oil: false, n: [0, 0] };
  const rule = serviceJson.rules.find((r) => r.b === car.b && r.e.includes(car.e));
  const { km, mo, s, ma } = (rule ?? serviceJson.general) as {
    km: [number, number];
    mo: number;
    s: string;
    ma?: boolean;
  };
  const count = (interval: number) =>
    Math.ceil(100000 / Math.min(interval, (KM_PER_YEAR * mo) / 12));
  return { oil: true, km, mo, s, ma, general: !rule, n: [count(km[1]), count(km[0])] };
}

export function slim(car: Car): SlimCar {
  const { v: _v, wb: _wb, W: _W, H: _H, tank: _t, cv: _cv, ...rest } = car;
  const brand = brandById.get(car.b)!;
  return { ...rest, bn: brand.n, cn: !!brand.cn, img: photos[car.id] && [photos[car.id].u, photos[car.id].w], svc: serviceOf(car) };
}

const energyFamily = (car: Car) =>
  car.e === "ev" ? "ev" : car.e === "phev" || car.e === "reev" ? "plug" : "fuel";

/** The rival closest in price, same kind of body first, then same kind of engine. */
export function closestRivals(car: Car, count: number, fromChina = !isChinese(car)) {
  return cars
    .filter((c) => c.id !== car.id && c.b !== car.b && isChinese(c) === fromChina)
    .map((c) => ({
      c,
      score:
        Math.abs(c.p - car.p) / car.p +
        (c.t === car.t ? 0 : 0.6) +
        (energyFamily(c) === energyFamily(car) ? 0 : 0.25) +
        (photos[c.id] ? 0 : 0.3),
    }))
    .sort((a, b) => a.score - b.score)
    .slice(0, count)
    .map((x) => x.c);
}
