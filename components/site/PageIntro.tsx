/**
 * The royal-blue band at the top of every public page (Dec 2026 redesign),
 * matching the home page hero. It sits inside each page's centred <main>, so
 * it breaks out to the full viewport width and cancels main's top padding.
 */
export function PageIntro({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <div className="relative -mt-10 mb-12 bg-royal text-white sm:-mt-14 md:mb-16 mx-[calc(50%-50vw)]">
      <div className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 md:py-16">
        <span className="text-[12px] font-bold uppercase tracking-[2.5px] text-sky">{eyebrow}</span>
        <h1 className="mt-3 font-serif text-[38px] font-semibold leading-[1.08] sm:text-[48px] lg:text-[54px]">{title}</h1>
        {intro ? <p className="mt-4 max-w-[680px] text-[17px] leading-relaxed text-white/90 lg:text-lg">{intro}</p> : null}
      </div>
    </div>
  );
}
