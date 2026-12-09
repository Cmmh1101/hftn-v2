import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { LegalPage } from "@/components/site/LegalPage";
import { getSiteSettings } from "@/lib/queries";
import { LEGAL_UPDATED, privacySections } from "@/lib/legal";

const FALLBACK_EMAIL = "admin@hopeforthenations7.org";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("legal");
  return { title: t("privacyTitle") };
}

export default async function PrivacyPage() {
  const [t, locale, settings] = await Promise.all([getTranslations("legal"), getLocale(), getSiteSettings()]);
  const lang = locale === "es" ? "es" : "en";
  return (
    <LegalPage
      eyebrow={t("eyebrow")}
      title={t("privacyTitle")}
      updated={t("updated", { date: LEGAL_UPDATED[lang] })}
      sections={privacySections(lang, settings.contact_email || FALLBACK_EMAIL)}
    />
  );
}
