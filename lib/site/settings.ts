import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { routing } from "@/i18n/routing";
import { SITE_TELEGRAM_URL } from "@/lib/site-contact";
import type {
  AppLocale,
  SiteSettingsDto,
  SiteSettingsInput,
} from "@/lib/site/types";
import prisma from "@/utils/db";

export const SITE_SETTINGS_ID = "default";

const APP_LOCALES = routing.locales as readonly AppLocale[];

export const SITE_SETTINGS_DEFAULTS: SiteSettingsInput = {
  regionCode: "UA",
  enabledLocales: [...APP_LOCALES],
  defaultLocale: routing.defaultLocale as AppLocale,
  phoneDisplay: "+380 44 123 45 67",
  email: "info@m-truck.ua",
  address: "Луцьк",
  hours: "Пн–Пт: 09:00–18:00\nСб–Нд: вихідні",
  telegramUrl: SITE_TELEGRAM_URL,
  companyName: "M-TRUCK",
  companyLegalName: null,
  companyTaxId: null,
};

export function toPhoneHref(display: string): string {
  const digits = display.replace(/\D/g, "");
  return digits ? `tel:+${digits}` : "#";
}

export function toEmailHref(email: string): string {
  const trimmed = email.trim();
  return trimmed ? `mailto:${trimmed}` : "#";
}

function isAppLocale(value: unknown): value is AppLocale {
  return (
    typeof value === "string" &&
    (APP_LOCALES as readonly string[]).includes(value)
  );
}

export function parseEnabledLocales(raw: unknown): AppLocale[] {
  if (!Array.isArray(raw)) {
    return [...SITE_SETTINGS_DEFAULTS.enabledLocales];
  }
  const parsed = raw.filter(isAppLocale);
  const unique = [...new Set(parsed)];
  return unique.length > 0
    ? unique
    : [...SITE_SETTINGS_DEFAULTS.enabledLocales];
}

function mapRow(row: {
  id: string;
  regionCode: string;
  enabledLocales: Prisma.JsonValue;
  defaultLocale: string;
  phoneDisplay: string;
  email: string;
  address: string;
  hours: string;
  telegramUrl: string;
  companyName: string;
  companyLegalName: string | null;
  companyTaxId: string | null;
}): SiteSettingsDto {
  const enabledLocales = parseEnabledLocales(row.enabledLocales);
  const defaultLocale = isAppLocale(row.defaultLocale)
    ? row.defaultLocale
    : enabledLocales[0] ?? SITE_SETTINGS_DEFAULTS.defaultLocale;
  const safeDefault = enabledLocales.includes(defaultLocale)
    ? defaultLocale
    : enabledLocales[0] ?? SITE_SETTINGS_DEFAULTS.defaultLocale;

  return {
    id: row.id,
    regionCode: row.regionCode,
    enabledLocales,
    defaultLocale: safeDefault,
    phoneDisplay: row.phoneDisplay,
    phoneHref: toPhoneHref(row.phoneDisplay),
    email: row.email,
    emailHref: toEmailHref(row.email),
    address: row.address,
    hours: row.hours,
    telegramUrl: row.telegramUrl,
    companyName: row.companyName,
    companyLegalName: row.companyLegalName,
    companyTaxId: row.companyTaxId,
  };
}

async function createDefaultRow() {
  return prisma.siteSettings.create({
    data: {
      id: SITE_SETTINGS_ID,
      regionCode: SITE_SETTINGS_DEFAULTS.regionCode,
      enabledLocales: SITE_SETTINGS_DEFAULTS.enabledLocales,
      defaultLocale: SITE_SETTINGS_DEFAULTS.defaultLocale,
      phoneDisplay: SITE_SETTINGS_DEFAULTS.phoneDisplay,
      email: SITE_SETTINGS_DEFAULTS.email,
      address: SITE_SETTINGS_DEFAULTS.address,
      hours: SITE_SETTINGS_DEFAULTS.hours,
      telegramUrl: SITE_SETTINGS_DEFAULTS.telegramUrl,
      companyName: SITE_SETTINGS_DEFAULTS.companyName,
      companyLegalName: SITE_SETTINGS_DEFAULTS.companyLegalName,
      companyTaxId: SITE_SETTINGS_DEFAULTS.companyTaxId,
    },
  });
}

export const getSiteSettings = cache(async (): Promise<SiteSettingsDto> => {
  let row = await prisma.siteSettings.findUnique({
    where: { id: SITE_SETTINGS_ID },
  });
  if (!row) {
    try {
      row = await createDefaultRow();
    } catch {
      row = await prisma.siteSettings.findUnique({
        where: { id: SITE_SETTINGS_ID },
      });
      if (!row) {
        return {
          id: SITE_SETTINGS_ID,
          ...SITE_SETTINGS_DEFAULTS,
          phoneHref: toPhoneHref(SITE_SETTINGS_DEFAULTS.phoneDisplay),
          emailHref: toEmailHref(SITE_SETTINGS_DEFAULTS.email),
        };
      }
    }
  }
  return mapRow(row);
});

export async function updateSiteSettings(
  input: SiteSettingsInput
): Promise<SiteSettingsDto> {
  const enabledLocales = [...new Set(input.enabledLocales.filter(isAppLocale))];
  if (enabledLocales.length === 0) {
    throw new Error("LOCALES_REQUIRED");
  }
  const defaultLocale = enabledLocales.includes(input.defaultLocale)
    ? input.defaultLocale
    : enabledLocales[0];

  const row = await prisma.siteSettings.upsert({
    where: { id: SITE_SETTINGS_ID },
    create: {
      id: SITE_SETTINGS_ID,
      regionCode: input.regionCode,
      enabledLocales,
      defaultLocale,
      phoneDisplay: input.phoneDisplay,
      email: input.email,
      address: input.address,
      hours: input.hours,
      telegramUrl: input.telegramUrl,
      companyName: input.companyName,
      companyLegalName: input.companyLegalName,
      companyTaxId: input.companyTaxId,
    },
    update: {
      regionCode: input.regionCode,
      enabledLocales,
      defaultLocale,
      phoneDisplay: input.phoneDisplay,
      email: input.email,
      address: input.address,
      hours: input.hours,
      telegramUrl: input.telegramUrl,
      companyName: input.companyName,
      companyLegalName: input.companyLegalName,
      companyTaxId: input.companyTaxId,
    },
  });

  return mapRow(row);
}

export async function ensureSiteSettings(
  client: typeof prisma = prisma
): Promise<void> {
  const existing = await client.siteSettings.findUnique({
    where: { id: SITE_SETTINGS_ID },
    select: { id: true },
  });
  if (!existing) {
    await client.siteSettings.create({
      data: {
        id: SITE_SETTINGS_ID,
        regionCode: SITE_SETTINGS_DEFAULTS.regionCode,
        enabledLocales: SITE_SETTINGS_DEFAULTS.enabledLocales,
        defaultLocale: SITE_SETTINGS_DEFAULTS.defaultLocale,
        phoneDisplay: SITE_SETTINGS_DEFAULTS.phoneDisplay,
        email: SITE_SETTINGS_DEFAULTS.email,
        address: SITE_SETTINGS_DEFAULTS.address,
        hours: SITE_SETTINGS_DEFAULTS.hours,
        telegramUrl: SITE_SETTINGS_DEFAULTS.telegramUrl,
        companyName: SITE_SETTINGS_DEFAULTS.companyName,
        companyLegalName: SITE_SETTINGS_DEFAULTS.companyLegalName,
        companyTaxId: SITE_SETTINGS_DEFAULTS.companyTaxId,
      },
    });
  }
}
