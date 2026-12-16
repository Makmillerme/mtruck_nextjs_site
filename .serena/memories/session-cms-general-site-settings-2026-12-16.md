# CMS «Загальне» / SiteSettings (2026-12-16)

## Done
- Contact atmosphere L↔R mirror already completed earlier (arcs + lighting).
- Prisma singleton `SiteSettings` (id=`default`): regionCode, enabledLocales (Json), defaultLocale, phoneDisplay, email, address, hours, telegramUrl, companyName/LegalName/TaxId.
- `lib/site/settings.ts` — getSiteSettings (auto-create defaults), updateSiteSettings, ensureSiteSettings.
- `lib/site/actions.ts` — updateSiteSettingsAction (admin).
- Admin: `/admin/general` + Sidebar CMS child `cmsGeneral` («Загальне»).
- Form: `components/admin/general/site-settings-form.tsx`.
i18n: `SiteSettingsAdmin` + `Admin.cmsGeneral` in uk/en/de.

## Public wiring
- Footer, ContactPage, ProductDealerCard/PDP, Navbar phone + LocaleSwitcher `locales` from SiteSettings.
- Disabled locale → redirect in `app/[locale]/layout.tsx` via `x-mtruck-pathname` (proxy header) to defaultLocale.
- `SITE_TELEGRAM_URL` kept as seed default only.

## Ops
- `prisma db push` OK; `prisma generate` needed stopping next ofdev (EPERM on Windows DLL).
- `PRISMA_CLIENT_GEN` bumped to 8 in `utils/db.ts`.
- Default row created via ensureSiteSettings.

## Verify
- Open `/admin/general`, save contacts/languages.
- Check Footer/Contact/PDP/Telegram + lang switcher hide disabled locales.
