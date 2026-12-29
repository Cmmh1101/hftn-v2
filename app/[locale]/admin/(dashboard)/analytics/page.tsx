import { getLocale, getTranslations } from "next-intl/server";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatTile } from "@/components/ui/StatTile";
import { VisitsChart } from "@/components/site/VisitsChart";
import { formatCents, toIntlLocale } from "@/lib/format";
import {
  dateInZone,
  Ga4Error,
  getActiveNow,
  getGa4Report,
  getGa4Settings,
  shiftDate,
  type CountRow,
  type Ga4Report,
  type SourceRow,
} from "@/lib/ga4";
import { getDonations } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import type { Donation } from "@/lib/types";

const RANGES = [7, 28, 90] as const;
const DEFAULT_RANGE = 28;

export default async function AdminAnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const [t, locale, params] = await Promise.all([getTranslations("admin.analytics"), getLocale(), searchParams]);
  const days = RANGES.find((r) => String(r) === params.days) ?? DEFAULT_RANGE;
  const settings = getGa4Settings();

  if (settings.reporting.some((s) => !s.present)) {
    return (
      <main className="p-4 sm:p-8">
        <h1 className="mb-5 font-serif text-[26px] font-semibold">{t("title")}</h1>
        <Card className="max-w-2xl">
          <h2 className="mb-2 text-[17px] font-bold">{t("setupTitle")}</h2>
          <p className="mb-4 text-[15px] leading-relaxed text-muted">{t("setupBody")}</p>
          <ul className="flex flex-col gap-2 text-[15px]">
            {[...settings.tracking, ...settings.reporting].map((s) => (
              <li key={s.name} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-border-softer pb-2 last:border-b-0">
                <code className="text-[13.5px]">{s.name}</code>
                <span className={s.present ? "text-success-text" : "font-semibold text-muted"}>
                  {s.present ? `✓ ${t("settingReady")}` : t("settingMissing")}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </main>
    );
  }

  const [result, activeNow, donations] = await Promise.all([
    getGa4Report(days).catch((error: unknown) => {
      console.error("Google Analytics report failed:", error);
      return error instanceof Ga4Error ? error : new Ga4Error("unavailable", String(error));
    }),
    getActiveNow(),
    getDonationsIfAdmin(),
  ]);

  return (
    <main className="p-4 sm:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h1 className="font-serif text-[26px] font-semibold">{t("title")}</h1>
        {activeNow !== null ? <p className="text-[15px] text-muted">{t("activeNow", { count: activeNow })}</p> : null}
      </div>
      <nav aria-label={t("rangeLabel")} className="mb-6 flex flex-wrap gap-2.5">
        {RANGES.map((r) => (
          <Chip key={r} href={`/admin/analytics?days=${r}`} selected={r === days}>
            {t("lastDays", { count: r })}
          </Chip>
        ))}
      </nav>
      {result instanceof Ga4Error ? (
        <Card className="max-w-2xl">
          <h2 className="mb-2 text-[17px] font-bold">{t("errorTitle")}</h2>
          <p className="text-[15px] leading-relaxed text-muted">{t(`errors.${result.problem}`)}</p>
        </Card>
      ) : (
        <Dashboard
          report={result}
          days={days}
          donations={donations}
          missingTracking={settings.tracking.filter((s) => !s.present).map((s) => s.name)}
          intlLocale={toIntlLocale(locale)}
        />
      )}
    </main>
  );
}

/** Only admins may see gifts. The database would return an empty list to anyone else, which would read as "$0". */
async function getDonationsIfAdmin(): Promise<Donation[] | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  return profile?.role === "admin" ? getDonations() : null;
}

/** Gifts between two dates. `newGifts` leaves out monthly renewals, which don't come from a visit. */
function giftsBetween(donations: Donation[], from: string, to: string, timeZone: string) {
  const firstOfSubscription = new Map<string, Donation>();
  for (const d of donations) {
    if (!d.stripe_subscription_id) continue;
    const earliest = firstOfSubscription.get(d.stripe_subscription_id);
    if (!earliest || d.created_at < earliest.created_at) firstOfSubscription.set(d.stripe_subscription_id, d);
  }
  const inRange = donations.filter((d) => {
    const date = dateInZone(new Date(d.created_at), timeZone);
    return date >= from && date <= to;
  });
  return {
    cents: inRange.reduce((sum, d) => sum + d.amount_cents, 0),
    newGifts: inRange.filter((d) => !d.stripe_subscription_id || firstOfSubscription.get(d.stripe_subscription_id) === d).length,
  };
}

async function Dashboard({
  report,
  days,
  donations,
  missingTracking,
  intlLocale,
}: {
  report: Ga4Report;
  days: number;
  donations: Donation[] | null;
  missingTracking: string[];
  intlLocale: string;
}) {
  const t = await getTranslations("admin.analytics");
  const { current, previous, funnel } = report;

  const number = (n: number) => n.toLocaleString(intlLocale);
  const percent = (ratio: number) =>
    ratio.toLocaleString(intlLocale, { style: "percent", maximumFractionDigits: ratio < 0.1 ? 1 : 0 });
  const day = (iso: string, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString(intlLocale, { ...options, timeZone: "UTC" });
  const regionNames = new Intl.DisplayNames([intlLocale], { type: "region" });
  const countryName = (code: string) => {
    try {
      return /^[A-Z]{2}$/.test(code) ? (regionNames.of(code) ?? code) : t("unknown");
    } catch {
      return code;
    }
  };
  const named = (group: "channels" | "devices", name: string) => (t.has(`${group}.${name}`) ? t(`${group}.${name}`) : name);

  function change(now: number, before: number | undefined): string {
    if (!before) return t("noComparison");
    const ratio = (now - before) / before;
    if (Math.abs(ratio) < 0.005) return t("changeSame", { count: days });
    return t("change", { change: `${ratio > 0 ? "+" : "−"}${percent(Math.abs(ratio))}`, count: days });
  }

  const gifts = donations ? giftsBetween(donations, report.from, report.to, report.timeZone) : null;
  const giftsBefore = donations
    ? giftsBetween(donations, shiftDate(report.from, -days), shiftDate(report.from, -1), report.timeZone)
    : null;

  const points = report.visitsByDay.map((p) => ({
    label: day(p.date, { weekday: "short", month: "short", day: "numeric" }),
    visits: p.visits,
    value: number(p.visits),
  }));

  const steps = [
    { name: t("funnelPage"), count: funnel.donatePage },
    { name: t("funnelCheckout"), count: funnel.startedCheckout },
    { name: t("funnelGave"), count: funnel.gave },
  ];
  const actions = (["newsletter_signup", "contact_message", "volunteer_inquiry", "partner_inquiry"] as const).map((name) => ({
    name: t(`actions.${name}`),
    count: report.events[name] ?? 0,
  }));

  return (
    <>
      {missingTracking.length > 0 ? (
        <Card highlight padding="sm" className="mb-6 text-[15px] leading-relaxed">
          {t("trackingIncomplete", { names: missingTracking.join(", ") })}
        </Card>
      ) : current.visits === 0 ? (
        <Card highlight padding="sm" className="mb-6 text-[15px] leading-relaxed">
          {t("noVisitsYet")}
        </Card>
      ) : null}

      <div className={`mb-7 grid grid-cols-2 gap-4 ${gifts ? "lg:grid-cols-5" : "md:grid-cols-3"}`}>
        <StatTile variant="card" value={number(current.visitors)} label={t("visitors")} trend={change(current.visitors, previous?.visitors)} />
        <StatTile variant="card" value={number(current.visits)} label={t("visits")} trend={change(current.visits, previous?.visits)} />
        <StatTile variant="card" value={number(current.pageViews)} label={t("pageViews")} trend={change(current.pageViews, previous?.pageViews)} />
        {gifts ? (
          <>
            <StatTile
              variant="card"
              value={formatCents(gifts.cents, intlLocale)}
              label={t("donated")}
              trend={change(gifts.cents, giftsBefore?.cents)}
            />
            <StatTile
              variant="card"
              value={current.visits > 0 ? percent(gifts.newGifts / current.visits) : "–"}
              label={t("donationRate")}
              trend={t("donationRateDetail", { gifts: gifts.newGifts })}
            />
          </>
        ) : null}
      </div>

      <Card className="mb-7">
        <h2 className="mb-5 text-[15px] font-bold">{t("visitsByDay")}</h2>
        <VisitsChart points={points} locale={intlLocale} unit={t("visitsUnit")} label={t("chartLabel")} />
        <details className="mt-4 text-[13px]">
          <summary className="cursor-pointer font-semibold text-blue">{t("showTable")}</summary>
          <table className="mt-3 w-full max-w-sm">
            <tbody>
              {points.map((p) => (
                <tr key={p.label} className="border-b border-border-softer">
                  <th scope="row" className="py-1.5 text-left font-normal">{p.label}</th>
                  <td className="py-1.5 text-right tabular-nums">{p.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </Card>

      <div className="mb-7 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SourceTable
          title={t("channelsTitle")}
          hint={donations ? t("channelsHint") : undefined}
          rows={report.channels.map((c) => ({ ...c, name: named("channels", c.name) }))}
          showMoney={donations !== null}
          intlLocale={intlLocale}
        />
        <SourceTable
          title={t("campaignsTitle")}
          hint={t("campaignsHint")}
          rows={report.campaigns}
          showMoney={donations !== null}
          intlLocale={intlLocale}
        />
      </div>

      <div className="mb-7 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <CountList title={t("funnelTitle")} hint={t("funnelHint")} rows={steps} scale={funnel.donatePage} intlLocale={intlLocale} />
        <CountList title={t("actionsTitle")} rows={actions} intlLocale={intlLocale} />
      </div>

      <div className="mb-7 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <CountList title={t("pagesTitle")} rows={report.pages} intlLocale={intlLocale} />
        <CountList
          title={t("countriesTitle")}
          rows={report.countries.map((c) => ({ ...c, name: countryName(c.name) }))}
          intlLocale={intlLocale}
        />
        <CountList
          title={t("devicesTitle")}
          rows={report.devices.map((d) => ({ ...d, name: named("devices", d.name) }))}
          intlLocale={intlLocale}
        />
      </div>

      <div className="max-w-3xl text-[13px] leading-relaxed text-muted-2">
        <p>{t("period", { from: day(report.from), to: day(report.to), timeZone: report.timeZone })}</p>
        {gifts ? <p className="mt-1.5">{t("matched", { tracked: report.trackedGifts, total: gifts.newGifts })}</p> : null}
        {report.withheld ? <p className="mt-1.5">{t("withheld")}</p> : null}
      </div>
    </>
  );
}

async function SourceTable({
  title,
  hint,
  rows,
  showMoney,
  intlLocale,
}: {
  title: string;
  hint?: string;
  rows: SourceRow[];
  showMoney: boolean;
  intlLocale: string;
}) {
  const t = await getTranslations("admin.analytics");
  const max = Math.max(...rows.map((r) => r.visits), 1);
  return (
    <Card className="min-w-0">
      <h2 className="text-[15px] font-bold">{title}</h2>
      {hint ? <p className="mt-1 text-[13px] leading-relaxed text-muted-2 [overflow-wrap:anywhere]">{hint}</p> : null}
      {rows.length === 0 ? (
        <p className="mt-4 text-[15px] text-muted-2">{t("nothingYet")}</p>
      ) : (
        <table className="mt-4 w-full text-[15px]">
          <thead>
            <tr className="border-b border-border text-[12.5px] text-label">
              <th scope="col" className="pb-2 text-left font-bold">{t("colSource")}</th>
              <th scope="col" className="pb-2 pl-3 text-right font-bold">{t("visits")}</th>
              {showMoney ? (
                <>
                  <th scope="col" className="pb-2 pl-3 text-right font-bold">{t("colGifts")}</th>
                  <th scope="col" className="pb-2 pl-3 text-right font-bold">{t("colAmount")}</th>
                </>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-b border-border-softer last:border-b-0">
                <th scope="row" className={`${showMoney ? "w-1/2" : "w-4/5"} py-2.5 text-left font-normal [overflow-wrap:anywhere]`}>
                  <span className="mb-1.5 block">{r.name}</span>
                  <ProgressBar percent={(r.visits / max) * 100} color="blue" />
                </th>
                <td className="py-2.5 pl-3 text-right tabular-nums">{r.visits.toLocaleString(intlLocale)}</td>
                {showMoney ? (
                  <>
                    <td className="py-2.5 pl-3 text-right tabular-nums">{r.gifts.toLocaleString(intlLocale)}</td>
                    <td className="py-2.5 pl-3 text-right tabular-nums">{formatCents(r.amount * 100, intlLocale)}</td>
                  </>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}

async function CountList({
  title,
  hint,
  rows,
  scale,
  intlLocale,
}: {
  title: string;
  hint?: string;
  rows: CountRow[];
  /** What a full bar stands for. Defaults to the largest row. */
  scale?: number;
  intlLocale: string;
}) {
  const t = await getTranslations("admin.analytics");
  const max = Math.max(scale ?? 0, ...rows.map((r) => r.count), 1);
  return (
    <Card className="min-w-0">
      <h2 className="text-[15px] font-bold">{title}</h2>
      {hint ? <p className="mt-1 text-[13px] leading-relaxed text-muted-2">{hint}</p> : null}
      {rows.length === 0 ? (
        <p className="mt-4 text-[15px] text-muted-2">{t("nothingYet")}</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {rows.map((r) => (
            <li key={r.name}>
              <div className="mb-1.5 flex justify-between gap-4 text-[15px]">
                <span className="min-w-0 break-words">{r.name}</span>
                <span className="tabular-nums text-muted">{r.count.toLocaleString(intlLocale)}</span>
              </div>
              <ProgressBar percent={(r.count / max) * 100} color="blue" />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
