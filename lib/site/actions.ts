"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { routing } from "@/i18n/routing";
import { updateSiteSettings } from "@/lib/site/settings";
import type { AppLocale } from "@/lib/site/types";
import { getAdminUser } from "@/utils/session";
import type { ActionState } from "@/utils/types";

const localeSchema = z.enum(
  routing.locales as unknown as [AppLocale, ...AppLocale[]]
);

const siteSettingsSchema = z.object({
  regionCode: z.string().trim().min(2).max(8),
  enabledLocales: z.array(localeSchema).min(1),
  defaultLocale: localeSchema,
  phoneDisplay: z.string().trim().min(5).max(40),
  email: z.string().trim().email().max(120),
  address: z.string().trim().min(1).max(240),
  hours: z.string().trim().min(1).max(240),
  telegramUrl: z
    .string()
    .trim()
    .url()
    .max(200)
    .refine(
      (value) =>
        /^https:\/\/(t\.me|telegram\.me)\//i.test(value) ||
        value.startsWith("https://"),
      "TELEGRAM_URL"
    ),
  companyName: z.string().trim().min(1).max(120),
  companyLegalName: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  companyTaxId: z
    .string()
    .trim()
    .max(32)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

function formLocales(formData: FormData): AppLocale[] {
  return formData
    .getAll("enabledLocales")
    .map(String)
    .map((v) => v.trim())
    .filter(Boolean) as AppLocale[];
}

export async function updateSiteSettingsAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  await getAdminUser();
  const t = await getTranslations("SiteSettingsAdmin");

  const parsed = siteSettingsSchema.safeParse({
    regionCode: String(formData.get("regionCode") ?? ""),
    enabledLocales: formLocales(formData),
    defaultLocale: String(formData.get("defaultLocale") ?? ""),
    phoneDisplay: String(formData.get("phoneDisplay") ?? ""),
    email: String(formData.get("email") ?? ""),
    address: String(formData.get("address") ?? ""),
    hours: String(formData.get("hours") ?? ""),
    telegramUrl: String(formData.get("telegramUrl") ?? ""),
    companyName: String(formData.get("companyName") ?? ""),
    companyLegalName: String(formData.get("companyLegalName") ?? ""),
    companyTaxId: String(formData.get("companyTaxId") ?? ""),
  });

  if (!parsed.success) {
    return { ok: false, message: t("errorVALIDATION") };
  }

  if (!parsed.data.enabledLocales.includes(parsed.data.defaultLocale)) {
    return { ok: false, message: t("errorDEFAULT_LOCALE") };
  }

  try {
    await updateSiteSettings(parsed.data);
    revalidatePath("/", "layout");
    revalidatePath("/admin/general");
    return { ok: true, message: t("toastSaved") };
  } catch (error) {
    const code = error instanceof Error ? error.message : "SAVE_FAILED";
    if (code === "LOCALES_REQUIRED") {
      return { ok: false, message: t("errorLOCALES_REQUIRED") };
    }
    return { ok: false, message: t("errorSAVE_FAILED") };
  }
}
