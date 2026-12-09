import { PageIntro } from "@/components/site/PageIntro";
import type { LegalSection } from "@/lib/legal";

export function LegalPage({ eyebrow, title, updated, sections }: { eyebrow: string; title: string; updated: string; sections: LegalSection[] }) {
  return (
    <main className="mx-auto max-w-[1240px] px-5 sm:px-8 pb-16 sm:pb-20 pt-10 sm:pt-14">
      <PageIntro eyebrow={eyebrow} title={title} intro={updated} />
      <div className="max-w-[760px]">
        {sections.map((s) => (
          <section key={s.heading} className="mb-9">
            <h2 className="mb-3 font-serif text-[24px] font-semibold text-royal">{s.heading}</h2>
            <div className="flex flex-col gap-3 text-base leading-relaxed text-muted lg:text-[17px]">
              {s.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
