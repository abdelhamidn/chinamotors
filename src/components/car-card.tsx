import Link from "next/link";
import { ViewTransition } from "react";
import Shot from "./shot";
import { dh, fill, num } from "@/lib/format";
import type { Dict, Lang } from "@/lib/i18n";
import type { SlimCar } from "@/lib/types";

export const carName = (car: { bn: string; n: string }) => (car.n.startsWith(car.bn) ? car.n : `${car.bn} ${car.n}`);
export const morphName = (id: string) => `car-${id.replace("/", "-")}`;

export type CardText = Pick<Dict, "energyShort" | "unit"> & { from: string; noPhoto: string };
export const cardText = (t: Dict): CardText => ({ energyShort: t.energyShort, unit: t.unit, from: t.home.from, noPhoto: t.car.noPhoto });

export default function CarCard({ car, lang, t, eager, morph }: { car: SlimCar; lang: Lang; t: CardText; eager?: boolean; morph?: boolean }) {
  const facts = [
    t.energyShort[car.e],
    car.hp && `${num(car.hp, lang)} ${t.unit.hp}`,
    car.r ? `${num(car.r, lang)} ${t.unit.km}` : car.acc && `0-100: ${num(car.acc, lang)} ${t.unit.s}`,
  ].filter(Boolean);
  const shot = (
    <Shot img={car.img} alt={carName(car)} empty={t.noPhoto} eager={eager} className="aspect-[3/2] rounded-md" sizes="(min-width:1280px) 400px, (min-width:1024px) 31vw, (min-width:640px) 46vw, 92vw" />
  );
  return (
    <Link href={`/${lang}/models/${car.id}`} className="card group block" prefetch={false}>
      {morph ? <ViewTransition name={morphName(car.id)} share="morph" default="none">{shot}</ViewTransition> : shot}
      <h3 className="mt-3 text-lg leading-snug font-semibold group-hover:text-red"><bdi>{carName(car)}</bdi></h3>
      <p className="num font-medium">{fill(t.from, { p: dh(car.p, lang) })}</p>
      <p className="num text-sm text-steel">{facts.join(", ")}</p>
    </Link>
  );
}
