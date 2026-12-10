# Services CTA inset card (2026-12-10)

Problem: full-bleed `bg-foreground` CTA merged visually with footer (same token).

Fix (option 3, footer untouched):
- `ServicesCta`: outer `full-bleed bg-background` + `page-container py-16 md:py-24`
- Inner navy card: `rounded-sm bg-foreground overflow-hidden` grid photo|copy
- `data-header-surface="dark"` on the card, not the section
- UI Lab copy + catalog hint updated

Verified: ~96px light band below card, side inset ~34px, footer unchanged.
