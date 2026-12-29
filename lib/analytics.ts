// Browser-side Google Analytics helpers. Everything here is a no-op when the
// tag isn't on the page (no measurement ID, or an ad blocker removed it).

type GtagWindow = Window & { gtag?: (...args: unknown[]) => void };

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || null;

/** Event names the admin analytics page reads back. Change both sides together. */
export type SiteEvent =
  | "begin_checkout"
  | "newsletter_signup"
  | "contact_message"
  | "volunteer_inquiry"
  | "partner_inquiry";

export function trackEvent(name: SiteEvent, params: Record<string, unknown> = {}) {
  if (!GA_MEASUREMENT_ID || typeof window === "undefined") return;
  (window as GtagWindow).gtag?.("event", name, params);
}

export type GaVisit = { clientId: string; sessionId: string };

/**
 * The visitor's anonymous Analytics ids. They travel with a donation so the
 * Stripe webhook can credit the gift to the visit (and channel) it came from.
 * Resolves to null rather than ever holding up a donation.
 */
export async function getGaVisit(timeoutMs = 600): Promise<GaVisit | null> {
  const gtag = typeof window === "undefined" ? undefined : (window as GtagWindow).gtag;
  // No _ga cookie means the tag was blocked or analytics storage is off for this visitor.
  if (!GA_MEASUREMENT_ID || !gtag || !document.cookie.includes("_ga=")) return null;

  const read = (field: string) =>
    new Promise<string>((resolve) => gtag("get", GA_MEASUREMENT_ID, field, (value: unknown) => resolve(String(value ?? ""))));
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs));

  const ids = await Promise.race([Promise.all([read("client_id"), read("session_id")]), timeout]);
  return ids && ids[0] && ids[1] ? { clientId: ids[0], sessionId: ids[1] } : null;
}
