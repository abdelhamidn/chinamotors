"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Adds arrows and a position counter to a carousel that already scrolls by itself. */
export default function HeroControls({ children, count, label, prev, next }: { children: ReactNode; count: number; label: string; prev: string; next: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const el = track.current!;
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setAt([...el.children].indexOf(e.target))),
      { root: el, threshold: 0.6 },
    );
    [...el.children].forEach((c) => seen.observe(c));
    return () => seen.disconnect();
  }, []);

  const go = (step: number) => {
    const el = track.current!;
    const to = (at + step + count) % count;
    const sign = document.dir === "rtl" ? -1 : 1;
    el.scrollTo({ left: sign * to * el.clientWidth });
  };

  return (
    <section aria-label={label} aria-roledescription="carousel" className="relative">
      <div ref={track} className="hero" tabIndex={0}>{children}</div>
      <div className="pointer-events-none absolute inset-x-0 top-4 md:top-auto md:bottom-10">
        <div className="wrap flex items-center justify-end gap-2 text-white">
          <span className="num me-2 text-sm" dir="ltr" aria-hidden>{at + 1} / {count}</span>
          {([[-1, prev, "M15 5l-7 7 7 7"], [1, next, "M9 5l7 7-7 7"]] as const).map(([step, text, d]) => (
            <button key={text} type="button" aria-label={text} onClick={() => go(step)} className="pointer-events-auto grid size-11 place-items-center rounded-full bg-black/45 hover:bg-red">
              <svg viewBox="0 0 24 24" className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d={d} /></svg>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
