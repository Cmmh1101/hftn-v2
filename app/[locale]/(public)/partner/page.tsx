import type { Metadata } from "next";
import { Briefcase, Church, Landmark, School } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { InvolvePage } from "@/components/site/InvolvePage";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("partner");
  return { title: t("title"), description: t("intro") };
}

export default async function PartnerPage() {
  const t = await getTranslations("partner");
  return (
    <InvolvePage
      topic="partner"
      eyebrow={t("eyebrow")}
      title={t("title")}
      intro={t("intro")}
      waysTitle={t("waysTitle")}
      ways={[
        { Icon: Church, title: t("churchesTitle"), body: t("churchesBody") },
        { Icon: School, title: t("schoolsTitle"), body: t("schoolsBody") },
        { Icon: Briefcase, title: t("businessesTitle"), body: t("businessesBody") },
        { Icon: Landmark, title: t("foundationsTitle"), body: t("foundationsBody") },
      ]}
      aside={
        <Link href="/impact#reports" className="text-[15px] font-bold text-royal underline underline-offset-4">
          {t("financialsLink")}
        </Link>
      }
      formTitle={t("formTitle")}
      formIntro={t("formIntro")}
      formPlaceholder={t("formPlaceholder")}
    />
  );
}
