import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageIntro } from "@/components/site/PageIntro";
import { DonateForm } from "@/components/site/DonateForm";
import { getActivePrograms } from "@/lib/queries";

export default async function DonatePage() {
  const contentLocale = await getLocale();
  const [t, programs] = await Promise.all([getTranslations("donate"), getActivePrograms(contentLocale)]);

  return (
    <main className="mx-auto max-w-[1240px] px-5 sm:px-8 pb-16 sm:pb-20 pt-10 sm:pt-14">
      <PageIntro eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <DonateForm programs={programs} />
      <p className="mt-10 max-w-[680px] border-t border-border-soft pt-6 text-[15px] leading-relaxed text-muted">
        {t("howUsed")}{" "}
        <Link href="/impact#reports" className="font-semibold text-royal underline underline-offset-4">
          {t("howUsedLink")}
        </Link>
      </p>
    </main>
  );
}
