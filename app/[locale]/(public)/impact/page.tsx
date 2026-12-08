import { getTranslations, getLocale } from "next-intl/server";
import { Card } from "@/components/ui/Card";
import { StatTile } from "@/components/ui/StatTile";
import { Button } from "@/components/ui/Button";
import { PageIntro } from "@/components/site/PageIntro";
import { getImpactMilestones, getPrograms, getSiteSettings } from "@/lib/queries";
import { getPublicUrl } from "@/lib/storage";

export default async function ImpactPage() {
  const contentLocale = await getLocale();
  const [t, tRegions, settings, programs, milestones] = await Promise.all([
    getTranslations("impact"),
    getTranslations("regions"),
    getSiteSettings(),
    getPrograms(contentLocale),
    getImpactMilestones(contentLocale),
  ]);

  const IMPACT_STATS = [
    { value: settings.countries_served, label: t("statCountries") },
    { value: settings.jornadas_completed, label: t("statJornadas") },
    { value: settings.scholarships_stat, label: t("statStudents") },
    { value: settings.total_deployed, label: t("statDeployed") },
  ];

  // Real per-region totals from actual program records — participants from
  // programs still only "Planned" haven't been reached yet, so those are
  // excluded rather than counted toward the total.
  const participantsInRegion = (region: string) =>
    programs
      .filter((p) => p.region === region && p.status !== "Planned")
      .reduce((sum, p) => sum + p.participants, 0);

  const REGION_REACH = [
    { region: "South America", label: tRegions("southAmerica") },
    { region: "North America", label: tRegions("northAmerica") },
  ].map((r) => ({ label: r.label, participants: participantsInRegion(r.region) }));

  const REPORTS = [
    { label: t("annualReport"), url: getPublicUrl(settings.annual_report_path) },
    { label: t("form990"), url: getPublicUrl(settings.form_990_path) },
    { label: t("letter501c3"), url: getPublicUrl(settings.letter_501c3_path) },
  ];

  return (
    <main className="mx-auto max-w-[1240px] px-5 sm:px-8 pb-16 sm:pb-20 pt-10 sm:pt-14">
      <PageIntro eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />

      <div className="mb-11 grid grid-cols-2 gap-5 md:grid-cols-4">
        {IMPACT_STATS.map((s) => (
          <Card key={s.label}>
            <StatTile value={s.value} label={s.label} tone="accent" countUp />
          </Card>
        ))}
      </div>

      <h2 className="mb-5 font-serif text-2xl font-semibold">{t("reachByRegion")}</h2>
      <div className="mb-11 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {REGION_REACH.map((r) => (
          <StatTile
            key={r.label}
            variant="card"
            tone="accent"
            value={r.participants.toLocaleString()}
            label={r.label.toUpperCase()}
            trend={t("participantsReached")}
          />
        ))}
      </div>

      {milestones.length > 0 ? (
        <>
          <h2 className="mb-5 font-serif text-2xl font-semibold">{t("milestonesTitle")}</h2>
          {/* Phones: a three-column table clips its last (most important) column, so each
              milestone becomes a stacked row instead. The table returns from 640px up. */}
          <Card padding="none" className="mb-11 overflow-hidden sm:hidden">
            <ul role="list" aria-label={t("milestonesTitle")}>
              {milestones.map((m) => (
                <li key={m.id} className="border-b border-border-soft px-5 py-4 last:border-b-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[15px] font-bold text-ink">{m.period}</span>
                    <span className="text-[13px] font-semibold uppercase tracking-wide text-label">{m.area}</span>
                  </div>
                  <p className="mt-1.5 text-base leading-snug text-ink">
                    {m.impact_value}
                    {m.is_goal ? (
                      <span className="ml-2 rounded-full bg-blue-soft px-2 py-0.5 text-xs font-bold text-blue">
                        {t("goalBadge")}
                      </span>
                    ) : null}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
          <Card padding="none" className="mb-11 hidden overflow-hidden sm:block">
            <table className="w-full text-left text-[15px]">
              <thead>
                <tr className="border-b border-border-soft bg-surface-soft-2 text-[13px] font-bold uppercase tracking-wide text-label">
                  <th className="px-5 py-3">{t("colPeriod")}</th>
                  <th className="px-5 py-3">{t("colArea")}</th>
                  <th className="px-5 py-3">{t("colImpact")}</th>
                </tr>
              </thead>
              <tbody>
                {milestones.map((m) => (
                  <tr key={m.id} className="border-b border-border-soft last:border-b-0">
                    <td className="px-5 py-3 font-semibold">{m.period}</td>
                    <td className="px-5 py-3 text-muted-2">{m.area}</td>
                    <td className="px-5 py-3">
                      {m.impact_value}
                      {m.is_goal ? (
                        <span className="ml-2 rounded-full bg-blue-soft px-2 py-0.5 text-xs font-bold text-blue">
                          {t("goalBadge")}
                        </span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      ) : null}

      <h2 id="reports" className="mb-5 scroll-mt-28 font-serif text-2xl font-semibold">{t("reportsTitle")}</h2>
      <div className="mb-11 grid grid-cols-1 gap-4 md:grid-cols-3">
        {REPORTS.map((r) => (
          <Card key={r.label} className="flex items-center justify-between">
            <span className="text-[15px] font-semibold">{r.label}</span>
            {r.url ? (
              <a href={r.url} target="_blank" rel="noreferrer" className="text-[13px] font-bold text-blue">
                {t("pdf")}
              </a>
            ) : (
              <span className="text-[13px] italic text-label">{t("comingSoon")}</span>
            )}
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-6 rounded-lg bg-gradient-to-br from-ink-soft via-ink to-ink-dark p-9 shadow-[0_4px_20px_rgba(1,19,50,0.25)]">
        <div>
          <div className="font-serif text-[22px] font-semibold text-white">{t("ctaTitle")}</div>
          <div className="mt-1.5 text-[15px] text-white/80">{t("ctaBody")}</div>
        </div>
        <Button href="/contact" variant="accentOnDark">
          {t("talkToTeam")}
        </Button>
      </div>
    </main>
  );
}
