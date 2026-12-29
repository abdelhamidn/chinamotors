import { photoSet } from "@/lib/photo";

/** A car photo that reserves its space, or a plain name plate when there is no free photo. */
export default function Shot({
  img, alt, sizes, eager, className = "aspect-[3/2]", empty,
}: {
  img?: [string, number]; alt: string; sizes: string; eager?: boolean; className?: string; empty: string;
}) {
  if (!img) {
    return (
      <div className={`shot grid place-items-center p-4 text-center ${className}`}>
        <div>
          <p className="text-xl font-semibold text-steel">{alt}</p>
          <p className="text-sm text-steel">{empty}</p>
        </div>
      </div>
    );
  }
  return (
    <div className={`shot ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- sizes are already pre-generated, no optimizer needed */}
      <img
        {...photoSet(...img)}
        sizes={sizes}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
      />
    </div>
  );
}
