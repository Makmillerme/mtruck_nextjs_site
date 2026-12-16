# PDP / contact polish (2026-12-15)

## Financing summary (`financing-calculator`)
- Mobile/sm: row — facts `dl` (аванс/разом) зліва, monthly stack (`$` + extras + «на місяць») одним блоком справа.
- lg+: колонка справа (`flex-col items-end`), monthly зверху, `dl` з `border-t`.

## Dealer card
- Адреса: Footer/Contact → **Луцьк** (uk/en/de), тимчасово.
- Телефон-кнопку прибрано; лишився Telegram + inquiry CTA.

## Related
- `fetchRelatedProducts`: same `taxonomyNodeId`, `orderBy: createdAt desc`, exclude self — справді останні з тієї ж папки (cache tag products).

## Contact stage
- Phone CTA: `lg:hidden` (на ПК немає).
- `data-header-surface="dark"` на секції; inner `py-8 md:py-10` як у about.

## Mobile menu
- `UserAccountSheet` `SheetContent className="pt-14"` — контент під висоту site-header.