"use client";

import { useState } from "react";

type Point = { label: string; visits: number; value: string };

/** Smallest clean number (1, 2 or 5 times a power of ten) at or above `max`, even so the midpoint is whole. */
function niceMax(max: number): number {
  if (max <= 2) return 2;
  const power = 10 ** Math.floor(Math.log10(max));
  const step = [1, 2, 4, 6, 8, 10].find((s) => s * power >= max) ?? 10;
  return step * power;
}

export function VisitsChart({ points, locale, unit, label }: { points: Point[]; locale: string; unit: string; label: string }) {
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(...points.map((p) => p.visits)));
  const last = points.length - 1;
  const x = (i: number) => (last === 0 ? 50 : (i / last) * 100);
  const y = (visits: number) => 100 - (visits / top) * 100;
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.visits)}`).join(" ");
  const current = active === null ? null : points[active];

  function onPointer(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / box.width;
    setActive(Math.max(0, Math.min(last, Math.round(ratio * last))));
  }

  function onKey(event: React.KeyboardEvent) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    setActive((prev) => Math.max(0, Math.min(last, (prev ?? last) + step)));
  }

  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-3">
      <div className="flex h-[200px] flex-col justify-between text-right text-xs leading-none tabular-nums text-muted-2">
        {[top, top / 2, 0].map((tick) => (
          <span key={tick} className="-my-1.5">
            {tick.toLocaleString(locale)}
          </span>
        ))}
      </div>
      <div
        role="group"
        tabIndex={0}
        aria-label={label}
        className="relative h-[200px] touch-pan-y"
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={() => setActive(null)}
        onKeyDown={onKey}
        onFocus={() => setActive((prev) => prev ?? last)}
        onBlur={() => setActive(null)}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 h-full w-full overflow-visible">
          {[0, 50, 100].map((g) => (
            <line key={g} x1="0" x2="100" y1={g} y2={g} className="stroke-border-softer" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={`${line} L${x(last)},100 L${x(0)},100 Z`} className="fill-blue" fillOpacity="0.1" />
          <path
            d={line}
            fill="none"
            className="stroke-blue"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {current && active !== null ? (
          <>
            <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-label/50" style={{ left: `${x(active)}%` }} />
            <div
              aria-hidden
              className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-blue"
              style={{ left: `${x(active)}%`, top: `${y(current.visits)}%` }}
            />
            <div
              role="status"
              className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-md border border-border bg-white px-3 py-2 text-[13px] shadow-md"
              style={x(active) > 50 ? { right: `calc(${100 - x(active)}% + 12px)` } : { left: `calc(${x(active)}% + 12px)` }}
            >
              <div className="font-bold text-ink">
                {current.value} {unit}
              </div>
              <div className="text-muted-2">{current.label}</div>
            </div>
          </>
        ) : null}
      </div>
      <div className="col-start-2 mt-2.5 flex justify-between text-xs text-muted-2">
        <span>{points[0].label}</span>
        <span>{points[last].label}</span>
      </div>
    </div>
  );
}
