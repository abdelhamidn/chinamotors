import Bars from "./bars";
import Shot from "./shot";
import { carName } from "./car-card";
import type { Dict, Lang } from "@/lib/i18n";
import { compareCars } from "@/lib/metrics";
import type { SlimCar } from "@/lib/types";

const KEYS = ["price", "acc", "vmax", "range", "boot", "warranty"];

/** Two cars, six figures. Rendered on the server, no script. */
export default function Duel({ cars, lang, t, photos = true }: { cars: SlimCar[]; lang: Lang; t: Dict; photos?: boolean }) {
  const metrics = compareCars(cars, lang, { ...t, na: t.car.na, warranty: t.compare.warranty })
    .flatMap((g) => g.metrics)
    .filter((m) => KEYS.includes(m.key));
  return (
    <div className="mt-8">
      {photos && (
        <div className="grid grid-cols-2 gap-3 md:gap-5">
          {cars.map((car) => (
            <div key={car.id}>
              <Shot img={car.img} alt={carName(car)} empty={t.car.noPhoto} sizes="(min-width:1280px) 610px, 48vw" className="aspect-[3/2] rounded-md md:aspect-[2/1]" />
              <p className="mt-3 text-lg font-semibold md:text-2xl"><bdi>{carName(car)}</bdi></p>
            </div>
          ))}
        </div>
      )}
      <div className="bars-in mt-8 grid gap-x-12 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
        {metrics.map((m) => <Bars key={m.key} metric={m} best={t.compare.best} />)}
      </div>
    </div>
  );
}
