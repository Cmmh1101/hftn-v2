import type { DonationKind } from "@/lib/types";

/**
 * Reports a completed gift to Google Analytics from the Stripe webhook, so it
 * counts even if the donor closes the tab before the thank-you page. Sends no
 * name, email or other donor details.
 *
 * Skipped when the visit is unknown (ad blocker, no analytics cookie): sending
 * it anyway would invent a visitor with no source. The admin page shows how
 * many gifts were matched, and its totals come from our own records.
 */
export async function sendPurchaseToGa(params: {
  transactionId: string;
  amountCents: number;
  kind: DonationKind;
  programName: string | null;
  clientId: string | undefined;
  sessionId: string | undefined;
}) {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const apiSecret = process.env.GA4_API_SECRET?.trim();
  if (!measurementId || !apiSecret || !params.clientId || !params.sessionId) return;

  const value = params.amountCents / 100;
  const url = new URL("https://www.google-analytics.com/mp/collect");
  url.searchParams.set("measurement_id", measurementId);
  url.searchParams.set("api_secret", apiSecret);

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(5000),
    body: JSON.stringify({
      client_id: params.clientId,
      events: [
        {
          name: "purchase",
          params: {
            transaction_id: params.transactionId,
            session_id: params.sessionId,
            engagement_time_msec: 1,
            currency: "USD",
            value,
            items: [
              {
                item_name: (params.programName ?? "Wherever needed most").slice(0, 100),
                item_category: params.kind,
                price: value,
                quantity: 1,
              },
            ],
          },
        },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Google Analytics rejected the purchase event (${res.status})`);
}
