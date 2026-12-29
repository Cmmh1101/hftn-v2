"use client";

import { useActionState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { trackEvent } from "@/lib/analytics";
import { subscribeNewsletter, type NewsletterFormState } from "@/app/[locale]/(public)/actions";

const initialState: NewsletterFormState = { status: "idle" };

/**
 * "stacked": input above a text button (light backgrounds).
 * "inline": input and pill button side by side, for the royal-blue band on the
 * home page. Pass `labelledBy` there so the field is named by the visible heading.
 */
export function NewsletterForm({ variant = "stacked", labelledBy }: { variant?: "stacked" | "inline"; labelledBy?: string }) {
  const t = useTranslations("footer");
  const toast = useToast();
  const [state, formAction, pending] = useActionState(subscribeNewsletter, initialState);

  useEffect(() => {
    if (state.status === "success" && state.message) toast.success(state.message);
    if (state.status === "error" && state.message) toast.error(state.message);
    if (state.status === "success") trackEvent("newsletter_signup");
  }, [state, toast]);

  if (state.status === "success") {
    return <p className={variant === "inline" ? "text-[15px] text-white" : "text-[15px] text-muted-2"}>{state.message}</p>;
  }

  if (variant === "inline") {
    return (
      <form action={formAction} aria-busy={pending} className="w-full">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="email"
            name="email"
            required
            aria-labelledby={labelledBy}
            placeholder={t("newsletterPlaceholder")}
            className="min-h-11 flex-1 rounded-full border-0 bg-white px-5 text-base text-royal-deep placeholder:text-label focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
          />
          <button
            type="submit"
            disabled={pending}
            className="min-h-11 cursor-pointer rounded-full border-[1.5px] border-white/80 px-6 text-[15px] font-bold text-white hover:bg-white/10 disabled:opacity-70"
          >
            {pending ? (
              <span className="inline-flex items-center gap-2">
                <Spinner className="h-3.5 w-3.5" />
                {t("newsletterSending")}
              </span>
            ) : (
              t("newsletterButton")
            )}
          </button>
        </div>
        {state.status === "error" ? <p className="mt-2 text-[13px] text-gold">{state.message}</p> : null}
      </form>
    );
  }

  return (
    <form action={formAction} aria-busy={pending} className="flex flex-col gap-2">
      <Input
        type="email"
        name="email"
        placeholder={t("newsletterPlaceholder")}
        required
      />
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 w-fit cursor-pointer text-[15px] font-bold text-blue hover:text-blue-hover"
      >
        {pending ? (
          <span className="inline-flex items-center gap-2">
            <Spinner className="h-3.5 w-3.5" />
            {t("newsletterSending")}
          </span>
        ) : (
          t("newsletterButton")
        )}
      </button>
      {state.status === "error" ? <p className="text-[13px] text-red-600">{state.message}</p> : null}
    </form>
  );
}
