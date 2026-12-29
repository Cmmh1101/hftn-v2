import { createSign } from "node:crypto";
import { unstable_cache } from "next/cache";

// Reads the site's Google Analytics (GA4) reports for the admin, using a
// service account that has Viewer access to the property. Server only.

const API = "https://analyticsdata.googleapis.com/v1beta";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/analytics.readonly";

export type Ga4Problem = "permission" | "apiDisabled" | "credentials" | "property" | "unavailable";

export class Ga4Error extends Error {
  constructor(
    readonly problem: Ga4Problem,
    detail: string,
  ) {
    super(detail);
  }
}

function config() {
  return {
    propertyId: process.env.GA4_PROPERTY_ID?.trim().replace(/^properties\//, "") ?? "",
    clientEmail: process.env.GA4_CLIENT_EMAIL?.trim() ?? "",
    // Hosting dashboards usually store the key on one line with literal \n, sometimes quoted.
    privateKey: process.env.GA4_PRIVATE_KEY?.trim().replace(/^"|"$/g, "").replace(/\\n/g, "\n") ?? "",
  };
}

export type Ga4Setting = { name: string; present: boolean };

/** Which settings are filled in, so the admin page can say exactly what is missing. Never exposes values. */
export function getGa4Settings(): { reporting: Ga4Setting[]; tracking: Ga4Setting[] } {
  const { propertyId, clientEmail, privateKey } = config();
  return {
    tracking: [
      { name: "NEXT_PUBLIC_GA_MEASUREMENT_ID", present: Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim()) },
      { name: "GA4_API_SECRET", present: Boolean(process.env.GA4_API_SECRET?.trim()) },
    ],
    reporting: [
      { name: "GA4_PROPERTY_ID", present: Boolean(propertyId) },
      { name: "GA4_CLIENT_EMAIL", present: Boolean(clientEmail) },
      { name: "GA4_PRIVATE_KEY", present: Boolean(privateKey) },
    ],
  };
}

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;

  const { clientEmail, privateKey } = config();
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: clientEmail,
    scope: SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  })}`;

  let signature: string;
  try {
    signature = createSign("RSA-SHA256").update(unsigned).sign(privateKey, "base64url");
  } catch {
    throw new Ga4Error("credentials", "GA4_PRIVATE_KEY is not a readable private key");
  }

  const res = await request(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature}`,
    }),
  });
  if (!res.ok) {
    throw new Ga4Error(res.status < 500 ? "credentials" : "unavailable", `Google sign-in failed (${res.status})`);
  }
  const token = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: token.access_token, expiresAt: Date.now() + token.expires_in * 1000 };
  return token.access_token;
}

async function request(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  } catch (error) {
    throw new Ga4Error("unavailable", `Could not reach Google: ${(error as Error).message}`);
  }
}

async function callApi<T>(method: string, body: object): Promise<T> {
  const token = await getAccessToken();
  const res = await request(`${API}/properties/${config().propertyId}:${method}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.ok) return (await res.json()) as T;

  const detail = await res.text();
  const problem: Ga4Problem =
    res.status === 403
      ? /SERVICE_DISABLED|has not been used in project/.test(detail)
        ? "apiDisabled"
        : "permission"
      : res.status === 401
        ? "credentials"
        : res.status === 400 || res.status === 404
          ? "property"
          : "unavailable";
  throw new Ga4Error(problem, `Analytics Data API ${res.status}: ${detail.slice(0, 500)}`);
}

type Report = {
  rows?: { dimensionValues?: { value: string }[]; metricValues?: { value: string }[] }[];
  metadata?: { timeZone?: string; subjectToThresholding?: boolean };
};

type Row = { dims: string[]; nums: number[] };

function rows(report: Report | undefined): Row[] {
  return (report?.rows ?? []).map((row) => ({
    dims: (row.dimensionValues ?? []).map((d) => d.value),
    nums: (row.metricValues ?? []).map((m) => Number(m.value) || 0),
  }));
}

export type Totals = { visitors: number; visits: number; pageViews: number };
export type SourceRow = { name: string; visits: number; gifts: number; amount: number };
export type CountRow = { name: string; count: number };

export type Ga4Report = {
  /** First and last full day covered, YYYY-MM-DD in the property's time zone. */
  from: string;
  to: string;
  timeZone: string;
  current: Totals;
  /** null when the property has no data for the period before. */
  previous: Totals | null;
  visitsByDay: { date: string; visits: number }[];
  channels: SourceRow[];
  campaigns: SourceRow[];
  pages: CountRow[];
  countries: CountRow[];
  devices: CountRow[];
  funnel: { donatePage: number; startedCheckout: number; gave: number };
  events: Record<string, number>;
  /** Gifts Google Analytics could tie to a visit. */
  trackedGifts: number;
  /** Google left out small groups of visitors to protect their privacy. */
  withheld: boolean;
};

const names = (...list: string[]) => list.map((name) => ({ name }));
const matches = (fieldName: string, value: string) => ({
  filter: { fieldName, stringFilter: { matchType: "FULL_REGEXP", value } },
});
const byMetric = (metricName: string) => [{ metric: { metricName }, desc: true }];

export function shiftDate(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** YYYY-MM-DD of a moment, as seen in a time zone. */
export function dateInZone(moment: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(moment);
}

async function fetchReport(days: number): Promise<Ga4Report> {
  // Full days only (up to yesterday), so a half-finished today never looks like a drop.
  const current = { startDate: `${days}daysAgo`, endDate: "yesterday", name: "current" };
  const previous = { startDate: `${days * 2}daysAgo`, endDate: `${days + 1}daysAgo`, name: "previous" };
  const dateRanges = [current];
  const sourceMetrics = names("sessions", "ecommercePurchases", "purchaseRevenue");

  const [first, second] = await Promise.all([
    callApi<{ reports?: Report[] }>("batchRunReports", {
      requests: [
        { dateRanges: [current, previous], metrics: names("activeUsers", "sessions", "screenPageViews") },
        { dateRanges, dimensions: names("date"), metrics: names("sessions"), limit: 400 },
        {
          dateRanges,
          dimensions: names("sessionDefaultChannelGroup"),
          metrics: sourceMetrics,
          orderBys: byMetric("sessions"),
          limit: 20,
        },
        {
          dateRanges,
          dimensions: names("sessionCampaignName"),
          metrics: sourceMetrics,
          // "(direct)", "(organic)", "(referral)", "(not set)" are not campaigns.
          dimensionFilter: { notExpression: matches("sessionCampaignName", "\\(.*\\)") },
          orderBys: byMetric("sessions"),
          limit: 10,
        },
        {
          dateRanges,
          dimensions: names("pagePath"),
          metrics: names("screenPageViews"),
          dimensionFilter: { notExpression: matches("pagePath", "/(en|es)/admin.*") },
          orderBys: byMetric("screenPageViews"),
          limit: 10,
        },
      ],
    }),
    callApi<{ reports?: Report[] }>("batchRunReports", {
      requests: [
        {
          dateRanges,
          dimensions: names("countryId"),
          metrics: names("activeUsers"),
          orderBys: byMetric("activeUsers"),
          limit: 8,
        },
        { dateRanges, dimensions: names("deviceCategory"), metrics: names("sessions"), orderBys: byMetric("sessions") },
        // No dimension here: one person on /en/donate and /es/donate is still one person.
        { dateRanges, metrics: names("totalUsers"), dimensionFilter: matches("pagePath", "/(en|es)/donate/?") },
        {
          dateRanges,
          dimensions: names("eventName"),
          metrics: names("totalUsers", "eventCount"),
          dimensionFilter: {
            filter: {
              fieldName: "eventName",
              inListFilter: {
                values: [
                  "begin_checkout",
                  "purchase",
                  "newsletter_signup",
                  "contact_message",
                  "volunteer_inquiry",
                  "partner_inquiry",
                ],
              },
            },
          },
        },
      ],
    }),
  ]);

  const [totals, daily, channels, campaigns, pages] = first.reports ?? [];
  const [countries, devices, donatePage, events] = second.reports ?? [];

  const timeZone = totals?.metadata?.timeZone || "UTC";
  const to = shiftDate(dateInZone(new Date(), timeZone), -1);
  const from = shiftDate(to, 1 - days);

  const totalsFor = (range: string): Totals | null => {
    const row = rows(totals).find((r) => r.dims.includes(range));
    return row ? { visitors: row.nums[0], visits: row.nums[1], pageViews: row.nums[2] } : null;
  };

  // Google leaves out days without visits; the chart needs them as zeros.
  const visits = new Map(rows(daily).map((r) => [r.dims[0].replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3"), r.nums[0]]));
  const visitsByDay = Array.from({ length: days }, (_, i) => {
    const date = shiftDate(from, i);
    return { date, visits: visits.get(date) ?? 0 };
  });

  const toSource = (r: Row): SourceRow => ({ name: r.dims[0], visits: r.nums[0], gifts: r.nums[1], amount: r.nums[2] });
  const toCount = (r: Row): CountRow => ({ name: r.dims[0], count: r.nums[0] });
  const eventRows = rows(events);
  const eventUsers = (name: string) => eventRows.find((r) => r.dims[0] === name)?.nums[0] ?? 0;
  const channelRows = rows(channels).map(toSource);

  return {
    from,
    to,
    timeZone,
    current: totalsFor("current") ?? { visitors: 0, visits: 0, pageViews: 0 },
    previous: totalsFor("previous"),
    visitsByDay,
    channels: channelRows,
    campaigns: rows(campaigns).map(toSource),
    pages: rows(pages).map(toCount),
    countries: rows(countries).map(toCount),
    devices: rows(devices).map(toCount),
    funnel: {
      donatePage: rows(donatePage)[0]?.nums[0] ?? 0,
      startedCheckout: eventUsers("begin_checkout"),
      gave: eventUsers("purchase"),
    },
    events: Object.fromEntries(eventRows.map((r) => [r.dims[0], r.nums[1]])),
    trackedGifts: channelRows.reduce((sum, c) => sum + c.gifts, 0),
    withheld: [...(first.reports ?? []), ...(second.reports ?? [])].some((r) => r.metadata?.subjectToThresholding),
  };
}

/** Report for the last `days` full days, kept for 10 minutes to stay well inside Google's quota. */
export function getGa4Report(days: number): Promise<Ga4Report> {
  return unstable_cache(() => fetchReport(days), ["ga4-report", config().propertyId, String(days)], { revalidate: 600 })();
}

/** People on the site in the last 30 minutes, or null if Google doesn't answer. */
export async function getActiveNow(): Promise<number | null> {
  try {
    const report = await callApi<Report>("runRealtimeReport", { metrics: names("activeUsers") });
    return rows(report)[0]?.nums[0] ?? 0;
  } catch {
    return null;
  }
}
