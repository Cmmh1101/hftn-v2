"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { describeDbError, failure, success, type ActionResult } from "@/lib/action-result";
import { createClient } from "@/lib/supabase/server";
import { uploadFile, deleteFile } from "@/lib/storage";

const REPORTS = ["annual_report", "form_990", "letter_501c3"] as const;
const HERO_PHOTOS = ["hero_photo", "hero_side_1", "hero_side_2"] as const;

function revalidateSettings() {
  for (const locale of ["en", "es"]) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/impact`);
    revalidatePath(`/${locale}/admin/settings`);
  }
}

export async function updateSiteSettings(formData: FormData): Promise<ActionResult> {
  const t = await getTranslations("feedback");
  const supabase = await createClient();

  const { error: statsError } = await supabase
    .from("site_settings")
    .update({
      countries_served: String(formData.get("countries_served") ?? "").trim(),
      jornadas_completed: String(formData.get("jornadas_completed") ?? "").trim(),
      scholarships_stat: String(formData.get("scholarships_stat") ?? "").trim(),
      families_reached: String(formData.get("families_reached") ?? "").trim(),
      total_deployed: String(formData.get("total_deployed") ?? "").trim(),
      home_video_url: String(formData.get("home_video_url") ?? "").trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", true);
  if (statsError) return failure(describeDbError(statsError, t, "saveFailed"));

  // Saved separately so the numbers above still save if the 0020_org_details
  // migration hasn't been run yet; this part then reports its own error.
  const text = (name: string) => String(formData.get(name) ?? "").trim() || null;
  const { error: orgError } = await supabase
    .from("site_settings")
    .update({
      stats_as_of: text("stats_as_of"),
      ein: text("ein"),
      mailing_address: text("mailing_address"),
      contact_email: text("contact_email"),
      contact_phone: text("contact_phone"),
    })
    .eq("id", true);
  if (orgError) return failure(describeDbError(orgError, t, "saveFailed"));

  try {
    await saveFiles(formData);
  } catch (e) {
    console.error("Settings file update failed:", e);
    revalidateSettings();
    return failure(t("uploadFailed"));
  }

  revalidateSettings();
  return success(t("settingsSaved"));
}

// Reports (PDFs) and the home-page photos; runs after the numbers are saved.
async function saveFiles(formData: FormData) {
  const supabase = await createClient();

  for (const key of REPORTS) {
    const pathColumn = `${key}_path`;
    const file = formData.get(`${key}_file`) as File | null;
    const remove = formData.get(`remove_${key}`) === "on";

    if (file && file.size > 0) {
      const path = await uploadFile(file, "reports", key);
      await supabase.from("site_settings").update({ [pathColumn]: path }).eq("id", true);
    } else if (remove) {
      const { data } = await supabase.from("site_settings").select(pathColumn).eq("id", true).single();
      const current = (data as Record<string, string | null> | null)?.[pathColumn];
      await deleteFile(current);
      await supabase.from("site_settings").update({ [pathColumn]: null }).eq("id", true);
    }
  }

  // The home page hero: the large photo plus the two small ones beside it.
  for (const key of HERO_PHOTOS) {
    const pathColumn = `${key}_path`;
    const file = formData.get(`${key}_file`) as File | null;
    const remove = formData.get(`remove_${key}`) === "on";
    if (!(file && file.size > 0) && !remove) continue;

    const { data } = await supabase.from("site_settings").select(pathColumn).eq("id", true).single();
    const current = (data as Record<string, string | null> | null)?.[pathColumn];
    // A fresh filename per upload: a reused path would keep serving the old
    // image from the image CDN's cache after a replacement.
    const path = file && file.size > 0 ? await uploadFile(file, "site", `${key.replace(/_/g, "-")}-${Date.now()}`) : null;
    const { error } = await supabase.from("site_settings").update({ [pathColumn]: path }).eq("id", true);
    if (error) {
      // e.g. the 0021_hero_side_photos migration hasn't been run yet.
      await deleteFile(path);
      throw error;
    }
    await deleteFile(current);
  }
}
