# Auth pages layout canon (updated 2026-11-27)

Sign-in / sign-up: atmospheric branded entry (not muted plate alone).

## Shell
- `components/auth/auth-page-shell.tsx` — `full-bleed` + `hero.webp` + `bg-black/60` scrim
- Header chameleon: `id="auth-atmosphere"` (CSS first paint like `#hero`) + `data-header-surface="dark"` **only on absolute photo band** (not shell/form — else form Button becomes white plate); prod pulls `-mt-14 lg:-mt-16` + `pt-16 lg:pt-20` under fixed bar
- No extra logo/tagline above the card (Navbar already has brand)
- Photo: `fixed inset-0` `#auth-atmosphere` (stable crop; no layout height)
- Content: `flex-1` under header spacer — **no** `-mt` + `100dvh` (that overflowed document → Windows blue scrollbar)
- `html:has(#auth-atmosphere) { overflow:hidden; scrollbar-gutter:auto }` — no gutter/strip on auth
- Inner: `justify-center py-8` (equal air); no overflow-y-auto
- `preview` for UI Lab (local absolute bg)
- Pages: `app/[locale]/sign-in|sign-up/page.tsx` wrap form in shell
- `SiteChrome`: hide footer on auth paths; **Navbar stays**

## Forms
- `SignInForm` / `SignUpForm`: `AUTH_CARD_CLASS` = elevated `bg-background/95 border shadow-sm backdrop-blur-sm`
- Google button + OR divider **only** when `NEXT_PUBLIC_GOOGLE_AUTH === "true"` (no dead toast CTA)
- OR divider: hairlines + label (`AUTH_OR_LABEL_CLASS`) — **no** `bg-background` mask (white blotch on translucent card)
- Shared `GoogleMark`, `authHref()` preserves `redirect_url` between sign-in ↔ sign-up
- Both pages read `redirect_url` query (fallback `/products`)

## UI Lab
- Section `auth` (category brand) → `components/dev/ui-lab-auth.tsx`

## Soft nav
- After login: `router.push` + `router.refresh()` for navbar session chrome
- Avoid `loading.tsx` on auth (static form)

## Out of scope here
- Prod Google OAuth origin/callback, forgot-password, removing Navbar
