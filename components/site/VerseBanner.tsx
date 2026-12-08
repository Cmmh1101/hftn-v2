"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { getPublicUrl } from "@/lib/storage";

export type VerseItem = { id: string; reference: string; text: string };

const ROTATE_MS = 10_000;

/**
 * Bible-verse banner. With several verses it rotates by itself every few
 * seconds — paused while the visitor hovers/focuses it or has chosen
 * reduced motion — and always has previous/next and dot controls.
 * All verses are laid out in the same grid cell, so the banner never changes
 * height when it switches.
 */
export function VerseBanner({
  verses,
  backgroundPath,
  tone = "dark",
}: {
  verses: VerseItem[];
  backgroundPath?: string;
  /** "light": centered royal-blue verse on white, no photo (home page redesign). */
  tone?: "dark" | "light";
}) {
  const t = useTranslations("verses");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const count = verses.length;

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (count < 2 || paused || reducedMotion) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), ROTATE_MS);
    return () => window.clearInterval(id);
  }, [count, paused, reducedMotion]);

  if (count === 0) return null;
  const go = (next: number) => setIndex((next + count) % count);
  const light = tone === "light";
  const bg = light ? null : getPublicUrl(backgroundPath);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("label")}
      className={cn("relative overflow-hidden", light ? "bg-white text-royal" : "bg-ink-dark text-white")}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {bg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={bg} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-40" />
      ) : null}
      {light ? null : <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-ink-dark/70 via-ink/55 to-ink-dark/80" />}
      <div className={cn("relative mx-auto max-w-[900px] px-5 text-center sm:px-8", light ? "py-14 sm:py-20" : "py-16 sm:py-24")}>
        {light ? null : <div aria-hidden className="mb-4 font-serif text-5xl leading-none text-accent-strong">“</div>}
        <div className="grid">
          {verses.map((v, i) => (
            <figure
              key={v.id}
              aria-hidden={i !== index}
              className={cn(
                "col-start-1 row-start-1 flex flex-col items-center justify-center transition-opacity duration-700",
                i === index ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            >
              <blockquote className="font-serif text-xl font-medium italic leading-relaxed sm:text-2xl lg:text-[28px] lg:leading-[1.5]">
                {light ? <>“{v.text}”</> : v.text}
              </blockquote>
              <figcaption className={cn("mt-5 text-[13px] font-bold uppercase tracking-[2px]", light ? "text-royal-soft" : "text-accent-strong")}>
                {light ? v.reference : <>— {v.reference}</>}
              </figcaption>
            </figure>
          ))}
        </div>

        {count > 1 ? (
          <div className="mt-8 flex items-center justify-center gap-2" role="group" aria-label={t("controls")}>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label={t("previous")}
              className={cn("flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-2xl", light ? "text-royal/70 hover:bg-sky-soft hover:text-royal" : "text-white/80 hover:bg-white/10 hover:text-white")}
            >
              ‹
            </button>
            {verses.map((v, i) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t("goTo", { number: i + 1, total: count })}
                aria-current={i === index}
                className="flex h-11 w-6 cursor-pointer items-center justify-center"
              >
                <span className={cn("h-2.5 rounded-full transition-all", i === index ? (light ? "w-6 bg-gold" : "w-6 bg-accent-strong") : light ? "w-2.5 bg-royal/25" : "w-2.5 bg-white/40")} />
              </button>
            ))}
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label={t("next")}
              className={cn("flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-2xl", light ? "text-royal/70 hover:bg-sky-soft hover:text-royal" : "text-white/80 hover:bg-white/10 hover:text-white")}
            >
              ›
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
