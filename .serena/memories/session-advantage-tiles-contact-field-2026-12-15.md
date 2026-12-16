# Session 2026-12-15 — advantage tiles + contact field

## AdvantageStrip
З hairline-списка → **плитки** як у `#about`:
- `ul`: `gap-px overflow-hidden rounded-sm bg-foreground/10` + `sm:2` / `lg:4`
- `li`: `bg-background p-5 sm:p-6` (+ `mt-auto` на описі)
- `border` === `secondary` → не `bg-border` для щілин

Файл: `components/services/advantage-strip.tsx`

## #contact-atmosphere
Yard-лінії знову з `contactAtmosphere` (скоби + driveway + lot).
Під ними — **свій** glow (не about): radial справа `78%/38%` teal + вторинний знизу-ліворуч; далі оригінальні vignette.
About лишається: `18%/42%` blue plate + hatch.

## `/contact` stage responsive (2026-12-15)
- Висота за контентом — **без** `min-h-[700px]` / `items-center` (на wide лишало порожню navy під лівим текстом).
- 2 колонки з `md:` (`5/7`), `items-start`.
- Phone CTA лише `< md` (`md:hidden`).
- Padding: `pt-16 pb-12` → `md:pb-16` → `lg:pt-20 lg:pb-20`.
