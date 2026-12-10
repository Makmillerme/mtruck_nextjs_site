## Auth UI polish (2026-11-27)

Implemented plan auth_polish_gaps:
- `AuthPageShell`: full-bleed hero.webp + black/60 scrim, logo + brandTagline
- Elevated auth cards (`AUTH_CARD_CLASS`); Google + OR only if NEXT_PUBLIC_GOOGLE_AUTH=true
- Sign-up reads redirect_url; authHref preserves it between forms
- UI Lab section `auth` → ui-lab-auth.tsx
- i18n Auth.brandTagline uk/en/de
- Memory auth-layout-canon-2026-09 updated
