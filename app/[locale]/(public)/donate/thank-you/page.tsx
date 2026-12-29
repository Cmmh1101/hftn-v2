import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Button";
import { getStripe } from "@/lib/stripe";

type Props = { searchParams: Promise<{ session_id?: string }> };

/**
 * Stripe sends donors here with the Checkout Session id. We ask Stripe whether
 * the session actually finished, so a closed or failed checkout doesn't show a
 * "thank you" for a gift that never happened. Recording the donation itself
 * stays with the webhook.
 */
async function checkoutStatus(sessionId: string | undefined): Promise<"complete" | "open" | "unknown"> {
  if (!sessionId || !sessionId.startsWith("cs_")) return "unknown";
  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (session.status === "complete") return "complete";
    if (session.status === "open") return "open";
    return "unknown";
  } catch (error) {
    console.error("Could not look up checkout session:", error);
    return "unknown";
  }
}

export default async function DonateThankYouPage({ searchParams }: Props) {
  const [{ session_id: sessionId }, t] = await Promise.all([searchParams, getTranslations("donateThankYou")]);
  const status = await checkoutStatus(sessionId);

  if (status === "open") {
    return (
      <main className="mx-auto flex max-w-[640px] flex-col items-center px-5 sm:px-8 py-16 md:py-24 text-center">
        <h1 className="font-serif text-[30px] sm:text-[36px] font-semibold">{t("pendingTitle")}</h1>
        <p className="mt-4 text-base leading-relaxed lg:text-[17px] text-muted">{t("pendingBody")}</p>
        <Button href="/donate" variant="primary" className="mt-7">
          {t("tryAgain")}
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-[640px] flex-col items-center px-5 sm:px-8 py-16 md:py-24 text-center">
      <span className="text-[13px] font-bold uppercase tracking-[2px] text-blue">{t("eyebrow")}</span>
      <h1 className="mt-3.5 font-serif text-[30px] sm:text-[36px] font-semibold">{t("title")}</h1>
      <p className="mt-4 text-base leading-relaxed lg:text-[17px] text-muted">{t("body")}</p>
      <Button href="/" variant="primary" className="mt-7">
        {t("backHome")}
      </Button>
    </main>
  );
}
