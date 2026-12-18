import type { Metadata } from "next";
import { BookOpen, CalendarHeart, Mail } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Card } from "@/components/ui/Card";
import { PageIntro } from "@/components/site/PageIntro";
import { NewsletterForm } from "@/components/site/NewsletterForm";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("newsletterPage");
  return { title: t("title"), description: t("intro") };
}

/**
 * A page of its own for the newsletter sign-up, so the menu link works from
 * every page (a "/#newsletter" hash link to the home page did not scroll there
 * reliably after client-side navigation).
 */
export default async function NewsletterPage() {
  const t = await getTranslations("newsletterPage");
  const perks = [
    { Icon: BookOpen, title: t("storiesTitle"), body: t("storiesBody") },
    { Icon: CalendarHeart, title: t("eventsTitle"), body: t("eventsBody") },
    { Icon: Mail, title: t("monthlyTitle"), body: t("monthlyBody") },
  ];

  return (
    <main className="mx-auto max-w-[1240px] px-5 sm:px-8 pb-16 sm:pb-20 pt-10 sm:pt-14">
      <PageIntro eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />

      <section aria-labelledby="newsletter-form-heading" className="grid grid-cols-1 gap-8 rounded-2xl bg-sky-soft p-6 sm:p-10 md:grid-cols-[1fr_1.1fr] md:gap-12">
        <div>
          <h2 id="newsletter-form-heading" className="font-serif text-[28px] font-semibold leading-tight text-royal sm:text-[32px]">
            {t("formTitle")}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted lg:text-[17px]">{t("formIntro")}</p>
        </div>
        <div className="self-center [&_input]:bg-white">
          <NewsletterForm />
        </div>
      </section>

      <section aria-labelledby="perks-heading" className="mt-14">
        <h2 id="perks-heading" className="mb-6 font-serif text-[28px] font-semibold text-royal sm:text-[32px]">
          {t("perksTitle")}
        </h2>
        <ul role="list" className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {perks.map(({ Icon, title, body }) => (
            <li key={title}>
              <Card className="h-full">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-soft text-royal">
                  <Icon aria-hidden className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-serif text-[21px] font-semibold text-royal">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{body}</p>
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
