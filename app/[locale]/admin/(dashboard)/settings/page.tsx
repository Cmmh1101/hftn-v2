import { getTranslations } from "next-intl/server";
import { Input, Label } from "@/components/ui/Field";
import { ActionForm, SubmitButton } from "@/components/site/ActionForm";
import { Card } from "@/components/ui/Card";
import { Photo } from "@/components/ui/Photo";
import { getSiteSettings } from "@/lib/queries";
import { getPublicUrl } from "@/lib/storage";
import { updateSiteSettings } from "./actions";

export default async function AdminSettingsPage() {
  const [t, tForm, settings] = await Promise.all([
    getTranslations("admin.settings"),
    getTranslations("admin.form"),
    getSiteSettings(),
  ]);

  const REPORTS = [
    { key: "annual_report", pathField: "annual_report_path" as const, label: t("reportAnnual") },
    { key: "form_990", pathField: "form_990_path" as const, label: t("reportForm990") },
    { key: "letter_501c3", pathField: "letter_501c3_path" as const, label: t("reportLetter501c3") },
  ];

  const HERO_PHOTOS = [
    { key: "hero_photo", pathField: "hero_photo_path" as const, label: t("heroMainLabel"), aspect: "3/4", empty: t("noFileYet") },
    { key: "hero_side_1", pathField: "hero_side_1_path" as const, label: t("heroSide1Label"), aspect: "3/2", empty: t("heroSideEmpty") },
    { key: "hero_side_2", pathField: "hero_side_2_path" as const, label: t("heroSide2Label"), aspect: "3/2", empty: t("heroSideEmpty") },
  ];

  return (
    <main className="p-4 sm:p-8">
      <h1 className="mb-2 font-serif text-[26px] font-semibold">{t("title")}</h1>
      <p className="mb-6 max-w-xl text-[15px] text-muted-2">{t("intro")}</p>

      <ActionForm action={updateSiteSettings} className="flex max-w-xl flex-col gap-6">
        <Card className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>{t("fieldCountries")}</Label>
              <Input name="countries_served" defaultValue={settings.countries_served} className="w-full" />
            </div>
            <div>
              <Label>{t("fieldJornadas")}</Label>
              <Input name="jornadas_completed" defaultValue={settings.jornadas_completed} className="w-full" />
            </div>
          </div>
          <div>
            <Label>{t("fieldScholarships")}</Label>
            <Input name="scholarships_stat" defaultValue={settings.scholarships_stat} className="w-full" />
          </div>
          <div>
            <Label>{t("fieldFamilies")}</Label>
            <Input name="families_reached" defaultValue={settings.families_reached} className="w-full" />
          </div>
          <div>
            <Label>{t("fieldDeployed")}</Label>
            <Input name="total_deployed" defaultValue={settings.total_deployed} className="w-full" />
          </div>
          <div>
            <Label>{t("fieldStatsAsOf")}</Label>
            <Input name="stats_as_of" defaultValue={settings.stats_as_of ?? ""} placeholder={t("fieldStatsAsOfPlaceholder")} className="w-full" />
            <p className="mt-1 text-[13px] text-label">{t("fieldStatsAsOfHint")}</p>
          </div>
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="font-serif text-lg font-semibold">{t("orgTitle")}</h2>
          <p className="text-[13px] text-label">{t("orgHint")}</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>{t("fieldEin")}</Label>
              <Input name="ein" defaultValue={settings.ein ?? ""} placeholder="12-3456789" className="w-full" />
            </div>
            <div>
              <Label>{t("fieldPhone")}</Label>
              <Input name="contact_phone" type="tel" defaultValue={settings.contact_phone ?? ""} className="w-full" />
            </div>
          </div>
          <div>
            <Label>{t("fieldEmail")}</Label>
            <Input name="contact_email" type="email" defaultValue={settings.contact_email ?? ""} className="w-full" />
          </div>
          <div>
            <Label>{t("fieldAddress")}</Label>
            <Input name="mailing_address" defaultValue={settings.mailing_address ?? ""} className="w-full" />
          </div>
        </Card>

        <Card className="flex flex-col gap-3">
          <h2 className="font-serif text-lg font-semibold">{t("heroPhotoTitle")}</h2>
          <p className="text-[13px] text-label">{t("heroPhotoHint")}</p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {HERO_PHOTOS.map((h) => {
              const currentPath = settings[h.pathField];
              return (
                <div key={h.key} className="flex flex-col gap-2">
                  <Label>{h.label}</Label>
                  {currentPath ? (
                    <>
                      <Photo path={currentPath} alt="" aspect={h.aspect} rounded="8px" className="w-40" />
                      <label className="flex items-center gap-1.5 text-[13px] text-muted">
                        <input type="checkbox" name={`remove_${h.key}`} /> {tForm("removePhoto")}
                      </label>
                    </>
                  ) : (
                    <p className="text-[13px] italic text-label">{h.empty}</p>
                  )}
                  <Input type="file" name={`${h.key}_file`} accept="image/png,image/jpeg,image/webp" className="w-full" />
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="flex flex-col gap-3">
          <h2 className="font-serif text-lg font-semibold">{t("homeVideoTitle")}</h2>
          <p className="text-[13px] text-label">{t("homeVideoHint")}</p>
          <Input
            type="url"
            name="home_video_url"
            defaultValue={settings.home_video_url ?? ""}
            placeholder="https://www.youtube.com/watch?v=…"
            className="w-full"
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="font-serif text-lg font-semibold">{t("reportsTitle")}</h2>
          {REPORTS.map((r) => {
            const currentPath = settings[r.pathField];
            const currentUrl = getPublicUrl(currentPath);
            return (
              <div key={r.key}>
                <Label>{r.label}</Label>
                {currentUrl ? (
                  <div className="mb-1.5 flex items-center gap-3">
                    <a href={currentUrl} target="_blank" rel="noreferrer" className="text-[13px] font-bold text-blue">
                      {t("viewCurrent")}
                    </a>
                    <label className="flex items-center gap-1.5 text-[13px] text-muted">
                      <input type="checkbox" name={`remove_${r.key}`} /> {tForm("removeFile")}
                    </label>
                  </div>
                ) : (
                  <p className="mb-1.5 text-[13px] italic text-label">{t("noFileYet")}</p>
                )}
                <Input type="file" name={`${r.key}_file`} accept="application/pdf" className="w-full" />
              </div>
            );
          })}
        </Card>

        <div className="flex gap-3">
          <SubmitButton variant="primary">{tForm("save")}</SubmitButton>
        </div>
      </ActionForm>
    </main>
  );
}
