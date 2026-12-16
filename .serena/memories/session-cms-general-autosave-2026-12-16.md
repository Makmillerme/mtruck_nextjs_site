# CMS General autosave (2026-12-16)

## Problem
First version: explicit Save + uncontrolled fields.
Second: debounce 350ms + router.refresh every save → each letter saved and remounted while typing address.

## Canon now
`components/admin/general/site-settings-form.tsx`:
- Text fields: local onChange, persist on **blur** only, no router.refresh
- Locales / defaultLocale: immediate persist + router.refresh (chrome needs it)
- Server still revalidatePath for public pages on next nav
- saveChain + lastSaved guards; toast on successful persist
