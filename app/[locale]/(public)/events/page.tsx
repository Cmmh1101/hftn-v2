import { getTranslations, getLocale } from "next-intl/server";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageIntro } from "@/components/site/PageIntro";
import { getUpcomingEvents } from "@/lib/queries";
import { formatEventDay, formatEventMonth, toIntlLocale } from "@/lib/format";

export default async function EventsPage() {
  const contentLocale = await getLocale();
  const [t, locale, events] = await Promise.all([getTranslations("events"), getLocale(), getUpcomingEvents(contentLocale)]);
  const intlLocale = toIntlLocale(locale);

  return (
    <main className="mx-auto max-w-[1240px] px-5 sm:px-8 pb-16 sm:pb-20 pt-10 sm:pt-14">
      <PageIntro eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />

      {events.length === 0 ? (
        <Card highlight padding="lg" className="max-w-[720px]">
          <h2 className="font-serif text-2xl font-semibold text-royal">{t("noUpcomingTitle")}</h2>
          <p className="mt-2 text-base leading-relaxed text-muted">{t("noUpcomingBody")}</p>
          <Button href="/#newsletter" variant="primary" className="mt-5">
            {t("noUpcomingCta")}
          </Button>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {events.map((e) => (
            <Card
              key={e.id}
              className="grid grid-cols-[64px_1fr] items-center gap-x-4 gap-y-5 sm:grid-cols-[120px_1fr_auto] sm:gap-6"
            >
              <div className="border-r border-border-softer pr-4 text-center sm:pr-5 max-sm:pr-3">
                <div className="text-[13px] font-bold uppercase text-royal-soft">{formatEventMonth(e.event_date, intlLocale)}</div>
                <div className="font-serif text-[32px] font-bold text-royal">{formatEventDay(e.event_date, intlLocale)}</div>
              </div>
              <div>
                <h3 className="font-serif text-[21px] font-semibold text-royal">{e.name}</h3>
                <div className="mt-1.5 text-[15px] text-muted-2">{e.location}</div>
                <div className="mt-2 text-[15px] text-muted">{e.description}</div>
              </div>
              {/* Events have no sign-up link of their own yet, so the button goes to Contact. */}
              <Button href="/contact" variant="primary" size="sm" className="col-span-2 max-sm:w-full sm:col-span-1">
                {e.cta_label}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
