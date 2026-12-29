import { carName } from "./car-card";
import type { Metric } from "@/lib/metrics";

/** One figure, one bar per car. The best one is red and says so. */
export default function Bars({ metric, best }: { metric: Metric; best: string }) {
  const max = Math.max(...metric.rows.map((r) => r.value ?? 0), 1);
  return (
    <div>
      <h4 className="font-semibold">{metric.label}</h4>
      <ul className="mt-2 grid gap-3">
        {metric.rows.map((r) => (
          <li key={r.car.id}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-steel"><bdi>{carName(r.car)}</bdi></span>
              <span className={`num text-end ${r.best ? "font-semibold text-red" : "font-medium"}`}>
                {r.text}{r.best && <span className="ms-1 font-normal">({best})</span>}
              </span>
            </div>
            <div className="mt-1 bg-mist">
              <div className={`bar ${r.best ? "best" : ""}`} style={{ width: `${((r.value ?? 0) / max) * 100}%`, ...(!r.value && { minWidth: 0 }) }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
