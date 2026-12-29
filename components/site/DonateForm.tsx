"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { loadStripe } from "@stripe/stripe-js";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { getGaVisit, trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import type { DonationKind, Program } from "@/lib/types";

const TIER_AMOUNTS = [2500, 6000, 15000] as const;
const SPONSORSHIP_CENTS = 15000;

// Loaded once, outside render, as Stripe recommends. Without a publishable key
// the form falls back to sending donors to Stripe's hosted checkout page.
const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

type ActiveCheckout = { clientSecret: string; kind: DonationKind; amountCents: number; designation: string };

function formatGift(cents: number, locale: string): string {
  return (cents / 100).toLocaleString(locale === "es" ? "es-US" : "en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  });
}

function DesignationPill({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-full border border-border px-4.5 py-2.5 text-[15px] font-bold",
        selected ? "border-royal bg-royal text-white" : "bg-white text-muted hover:border-royal/40",
      )}
    >
      {children}
    </button>
  );
}

export function DonateForm({ programs }: { programs: Program[] }) {
  const t = useTranslations("donate");
  const tFeedback = useTranslations("feedback");
  const toast = useToast();
  const locale = useLocale();

  const designationPrograms = useMemo(
    () => programs.filter((p) => ["flagship", "continuous", "relief"].includes(p.category)),
    [programs],
  );

  const tiers = [
    { amountCents: TIER_AMOUNTS[0], label: "$25", desc: t("tier25Desc") },
    { amountCents: TIER_AMOUNTS[1], label: "$60", desc: t("tier60Desc") },
    { amountCents: TIER_AMOUNTS[2], label: "$150", desc: t("tier150Desc") },
  ];

  const [tierIndex, setTierIndex] = useState<number | "custom">(2);
  const [customAmount, setCustomAmount] = useState("");
  const [programId, setProgramId] = useState<string | null>(null);
  // Which button was pressed, so only that one shows the spinner.
  const [submitting, setSubmitting] = useState<DonationKind | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<ActiveCheckout | null>(null);

  const selectedProgram = programId ? designationPrograms.find((p) => p.id === programId) : null;
  const isSchoolOfHope = selectedProgram?.category === "flagship";

  const amountCents =
    tierIndex === "custom" ? Math.round(parseFloat(customAmount || "0") * 100) : tiers[tierIndex].amountCents;

  async function donate(kind: DonationKind) {
    setError(null);
    const finalAmountCents = kind === "sponsorship" ? SPONSORSHIP_CENTS : amountCents;
    if (!Number.isFinite(finalAmountCents) || finalAmountCents < 100) {
      setError(t("errorAmount"));
      toast.error(t("errorAmount"));
      return;
    }
    setSubmitting(kind);
    const value = finalAmountCents / 100;
    trackEvent("begin_checkout", {
      currency: "USD",
      value,
      items: [{ item_name: selectedProgram?.name ?? "Wherever needed most", item_category: kind, price: value, quantity: 1 }],
    });
    try {
      const gaVisit = await getGaVisit();
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gaVisit,
          amountCents: finalAmountCents,
          kind,
          programId,
          programName: selectedProgram?.name ?? null,
          locale,
          embedded: stripePromise !== null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const message = data.error ?? t("errorGeneric");
        setError(message);
        toast.error(message);
        setSubmitting(null);
        return;
      }
      if (data.clientSecret) {
        setCheckout({
          clientSecret: data.clientSecret,
          kind,
          amountCents: finalAmountCents,
          designation: selectedProgram?.name ?? t("whereverNeeded"),
        });
        setSubmitting(null);
        return;
      }
      // Hosted fallback: the button keeps its spinner until the browser leaves the page.
      toast.info(tFeedback("donateRedirect"));
      window.location.href = data.url;
    } catch {
      const message = navigator.onLine ? t("errorGeneric") : tFeedback("networkError");
      setError(message);
      toast.error(message);
      setSubmitting(null);
    }
  }

  if (checkout && stripePromise) {
    const amount = formatGift(checkout.amountCents, locale);
    const summaryKey =
      checkout.kind === "one_time" ? "checkoutOnce" : checkout.kind === "monthly" ? "checkoutMonthly" : "checkoutSponsorship";
    return (
      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-sky-soft px-5 py-4">
          <p className="text-[15px] font-bold text-royal">
            {t(summaryKey, { amount })}{" "}
            <span className="font-normal text-muted">{t("checkoutTo", { designation: checkout.designation })}</span>
          </p>
          <Button variant="outline" size="sm" onClick={() => setCheckout(null)}>
            {t("changeGift")}
          </Button>
        </div>
        {/* Stripe renders the payment form in its own secure frame; card details go straight to Stripe. */}
        <div className="overflow-hidden rounded-2xl border border-border bg-white">
          <EmbeddedCheckoutProvider
            key={checkout.clientSecret}
            stripe={stripePromise}
            options={{ clientSecret: checkout.clientSecret }}
          >
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>
        </div>
        <p className="mt-3 text-[13px] text-label">{t("secureNote")}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-9 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 md:grid-cols-4">
        {tiers.map((tier, i) => (
          <Card
            key={tier.label}
            highlight={tierIndex === i}
            className="min-w-0 cursor-pointer p-3! text-center sm:p-6!"
            onClick={() => setTierIndex(i)}
          >
            <div className="font-serif text-xl font-bold text-royal sm:text-2xl">{tier.label}</div>
            <div className="mt-1.5 text-[13px] text-muted-2">{tier.desc}</div>
          </Card>
        ))}
        <Card
          highlight={tierIndex === "custom"}
          className="min-w-0 cursor-pointer p-3! text-center sm:p-6!"
          onClick={() => setTierIndex("custom")}
        >
          {tierIndex === "custom" ? (
            <Input
              type="number"
              min={1}
              placeholder={t("tierCustom")}
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="w-full min-w-0 text-center"
              autoFocus
            />
          ) : (
            <div className="font-serif text-xl font-bold sm:text-2xl">{t("tierCustom")}</div>
          )}
          <div className="mt-1.5 text-[13px] text-muted-2">{t("tierCustomDesc")}</div>
        </Card>
      </div>

      <div className="mb-8">
        <div className="mb-3 text-[13px] font-bold uppercase tracking-wide text-label">{t("giveTo")}</div>
        <div className="flex flex-wrap gap-2.5">
          <DesignationPill selected={programId === null} onClick={() => setProgramId(null)}>
            {t("whereverNeeded")}
          </DesignationPill>
          {designationPrograms.map((p) => (
            <DesignationPill key={p.id} selected={programId === p.id} onClick={() => setProgramId(p.id)}>
              {p.name}
            </DesignationPill>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-3.5">
        <Button variant="accent" size="lg" className="max-sm:w-full" onClick={() => donate("one_time")} disabled={submitting !== null} aria-busy={submitting === "one_time"}>
          {submitting === "one_time" ? (
            <>
              <Spinner />
              {tFeedback("processing")}
            </>
          ) : (
            t("giveOnce")
          )}
        </Button>
        <Button variant="outline" size="lg" className="max-sm:w-full" onClick={() => donate("monthly")} disabled={submitting !== null} aria-busy={submitting === "monthly"}>
          {submitting === "monthly" ? (
            <>
              <Spinner />
              {tFeedback("processing")}
            </>
          ) : (
            t("giveMonthly")
          )}
        </Button>
        {isSchoolOfHope ? (
          <Button variant="outline" size="lg" className="max-sm:w-full" onClick={() => donate("sponsorship")} disabled={submitting !== null} aria-busy={submitting === "sponsorship"}>
          {submitting === "sponsorship" ? (
            <>
              <Spinner />
              {tFeedback("processing")}
            </>
          ) : (
            t("sponsorStudent")
          )}
          </Button>
        ) : null}
      </div>
      {isSchoolOfHope ? <p className="mt-3 max-w-md text-[13px] text-label">{t("sponsorNote")}</p> : null}
      {error ? <p className="mt-3 text-[13px] text-red-600">{error}</p> : null}
    </div>
  );
}
