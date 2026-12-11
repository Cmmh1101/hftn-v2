import type { Metadata } from "next";
import { CalendarHeart, GraduationCap, HandHeart, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { InvolvePage } from "@/components/site/InvolvePage";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("volunteer");
  return { title: t("title"), description: t("intro") };
}

export default async function VolunteerPage() {
  const t = await getTranslations("volunteer");
  return (
    <InvolvePage
      topic="volunteer"
      eyebrow={t("eyebrow")}
      title={t("title")}
      intro={t("intro")}
      waysTitle={t("waysTitle")}
      ways={[
        { Icon: HandHeart, title: t("jornadaTitle"), body: t("jornadaBody") },
        { Icon: GraduationCap, title: t("tutorTitle"), body: t("tutorBody") },
        { Icon: CalendarHeart, title: t("eventsTitle"), body: t("eventsBody") },
        { Icon: Sparkles, title: t("skillsTitle"), body: t("skillsBody") },
      ]}
      formTitle={t("formTitle")}
      formIntro={t("formIntro")}
      formPlaceholder={t("formPlaceholder")}
    />
  );
}
