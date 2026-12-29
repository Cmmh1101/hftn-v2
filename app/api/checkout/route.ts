import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSiteUrl } from "@/lib/site-url";
import type { DonationKind } from "@/lib/types";

function sponsorshipCancelAt(): number {
  const now = new Date();
  const year = now.getMonth() === 11 && now.getDate() > 25 ? now.getFullYear() + 1 : now.getFullYear();
  return Math.floor(new Date(year, 11, 31, 23, 59, 59).getTime() / 1000);
}

/** Anonymous Google Analytics ids sent by the donate form; anything unexpected is dropped. */
function gaMetadata(visit: unknown): Record<string, string> {
  const { clientId, sessionId } = (visit ?? {}) as { clientId?: unknown; sessionId?: unknown };
  if (typeof clientId !== "string" || !/^[\w.-]{1,64}$/.test(clientId)) return {};
  if (typeof sessionId !== "string" || !/^\d{1,20}$/.test(sessionId)) return {};
  return { ga_client_id: clientId, ga_session_id: sessionId };
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? request.headers.get("x-real-ip") ?? "unknown";
  const allowed = await checkRateLimit(`checkout:${ip}`, 10, 60);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  const body = await request.json();
  const amountCents = Number(body.amountCents);
  const kind = body.kind as DonationKind;
  const programId = (body.programId as string | null) ?? null;
  const programName = (body.programName as string | null) ?? null;
  const locale = body.locale === "es" ? "es" : "en";
  // The donate page embeds Stripe's checkout when it has a publishable key, and
  // falls back to Stripe's own hosted page otherwise.
  const embedded = body.embedded === true;

  if (!Number.isFinite(amountCents) || amountCents < 100) {
    return NextResponse.json({ error: "Enter an amount of at least $1." }, { status: 400 });
  }
  if (!["one_time", "monthly", "sponsorship"].includes(kind)) {
    return NextResponse.json({ error: "Invalid donation type." }, { status: 400 });
  }

  const siteUrl = getSiteUrl(request.url);
  const productName = programName ? `Donation — ${programName}` : "Donation — wherever needed most";
  const metadata: Record<string, string> = {
    kind,
    program_id: programId ?? "",
    program_name: programName ?? "",
    ...gaMetadata(body.gaVisit),
  };

  const session = await getStripe().checkout.sessions.create({
    mode: kind === "one_time" ? "payment" : "subscription",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: amountCents,
          product_data: { name: productName },
          ...(kind === "one_time" ? {} : { recurring: { interval: "month" } }),
        },
      },
    ],
    ...(kind !== "one_time"
      ? { subscription_data: { metadata, ...(kind === "sponsorship" ? { cancel_at: sponsorshipCancelAt() } : {}) } }
      : {}),
    metadata,
    submit_type: kind === "one_time" ? "donate" : undefined,
    ...(embedded
      ? {
          ui_mode: "embedded_page" as const,
          return_url: `${siteUrl}/${locale}/donate/thank-you?session_id={CHECKOUT_SESSION_ID}`,
        }
      : {
          success_url: `${siteUrl}/${locale}/donate/thank-you?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${siteUrl}/${locale}/donate`,
        }),
  });

  return NextResponse.json(embedded ? { clientSecret: session.client_secret } : { url: session.url });
}
