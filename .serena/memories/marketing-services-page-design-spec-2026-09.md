## Services page (/services) — visual composition 2026-11-27

Route: `app/[locale]/services/page.tsx` → `components/services-page.tsx`

### Section rhythm (different widget per band)
1. **Hero** `services-hero.tsx` — 12-col split: SectionIntro left + `hero.webp` panel with glass stats (`heroStatDays`, `heroStatEurope`)
2. **`#sale`** `sale-bento.tsx` — pastel; asymmetric bento: wide sale (photo strip + checklist 2-col) + navy finance rail + catalog CTA
3. **`#workshop`** `workshop-rows.tsx` — white; alternating rows (photo+pills / text+giant index plate)
4. **Advantages** `advantage-strip.tsx` — hairline tiles (`gap-px`, same grammar as #about)
5. **CTA** `services-cta.tsx` — navy `data-header-surface="dark"`; photo + intro + catalog/inverse inquiry

### Rules
- One radius `rounded-sm`, one photo asset, Manrope + mono indexes, `Lu*`
- Deep links `#sale` / `#workshop` preserved
- UI Lab: `services-page` section uses the same blocks
- Removed: `service-offer-card.tsx`, `advantage-tile.tsx` (uniform squares)
