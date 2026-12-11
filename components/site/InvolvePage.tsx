import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { PageIntro } from "@/components/site/PageIntro";
import { ContactForm } from "@/components/site/ContactForm";

export type InvolveWay = { Icon: LucideIcon; title: string; body: string };

/** Shared layout for the Volunteer and Partner pages: intro, ways to help, and a tagged contact form. */
export function InvolvePage({
  eyebrow,
  title,
  intro,
  waysTitle,
  ways,
  aside,
  formTitle,
  formIntro,
  formPlaceholder,
  topic,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  waysTitle: string;
  ways: InvolveWay[];
  aside?: React.ReactNode;
  formTitle: string;
  formIntro: string;
  formPlaceholder: string;
  topic: "volunteer" | "partner";
}) {
  return (
    <main className="mx-auto max-w-[1240px] px-5 sm:px-8 pb-16 sm:pb-20 pt-10 sm:pt-14">
      <PageIntro eyebrow={eyebrow} title={title} intro={intro} />

      <section aria-labelledby="ways-heading">
        <h2 id="ways-heading" className="mb-6 font-serif text-[28px] font-semibold text-royal sm:text-[32px]">
          {waysTitle}
        </h2>
        <ul role="list" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ways.map(({ Icon, title: wayTitle, body }) => (
            <li key={wayTitle}>
              <Card className="h-full">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-soft text-royal">
                  <Icon aria-hidden className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-serif text-[21px] font-semibold text-royal">{wayTitle}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{body}</p>
              </Card>
            </li>
          ))}
        </ul>
        {aside ? <div className="mt-5">{aside}</div> : null}
      </section>

      <section aria-labelledby="form-heading" className="mt-14 grid grid-cols-1 gap-8 rounded-2xl bg-sky-soft p-6 sm:p-10 md:grid-cols-[1fr_1.3fr] md:gap-12">
        <div>
          <h2 id="form-heading" className="font-serif text-[28px] font-semibold leading-tight text-royal sm:text-[32px]">
            {formTitle}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted lg:text-[17px]">{formIntro}</p>
        </div>
        <div className="[&_input]:bg-white [&_textarea]:bg-white">
          <ContactForm topic={topic} messagePlaceholder={formPlaceholder} />
        </div>
      </section>
    </main>
  );
}
