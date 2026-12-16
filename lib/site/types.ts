import type { routing } from "@/i18n/routing";

export type AppLocale = (typeof routing.locales)[number];

export type SiteSettingsDto = {
  id: string;
  regionCode: string;
  enabledLocales: AppLocale[];
  defaultLocale: AppLocale;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  emailHref: string;
  address: string;
  hours: string;
  telegramUrl: string;
  companyName: string;
  companyLegalName: string | null;
  companyTaxId: string | null;
};

export type SiteSettingsInput = {
  regionCode: string;
  enabledLocales: AppLocale[];
  defaultLocale: AppLocale;
  phoneDisplay: string;
  email: string;
  address: string;
  hours: string;
  telegramUrl: string;
  companyName: string;
  companyLegalName: string | null;
  companyTaxId: string | null;
};
