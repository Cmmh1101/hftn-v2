import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { LegalPage } from "@/components/site/LegalPage";
import { getSiteSettings } from "@/lib/queries";
import { LEGAL_UPDATED, termsSections } from "@/lib/legal";

const FALLBACK_EMAIL = "admin@hopeforthenations7.org";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("legal");
  return { title: t("termsTitle") };
}

export default async function TermsPage() {
  const [t, locale, settings] = await Promise.all([getTranslations("legal"), getLocale(), getSiteSettings()]);
  const lang = locale === "es" ? "es" : "en";
  return (
    <LegalPage
      eyebrow={t("eyebrow")}
      title={t("termsTitle")}
      updated={t("updated", { date: LEGAL_UPDATED[lang] })}
      sections={termsSections(lang, settings.contact_email || FALLBACK_EMAIL)}
    />
  );
}
