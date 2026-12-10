# /services «Про нас» — navy first fold (2026-12-10)

## Що зроблено
Перший екран `/services` (nav «Про нас») — navy `#061020`, без фото.

- `components/services/about-intro.tsx`: `id="about"`, `data-header-surface="dark"`, `-mt-14`/`pt-16` як Hero/Contact, `min-h-[600px]` / `lg:min-h-[700px]` `items-center`.
- Скоби: `LineFrame corners="pair"` (TR+BL chamfer).
- Ліва колонка: `SectionIntro` h1, tone dark.
- Права: `LineFocus` + підпис `aboutRoute` («Маршрут угоди») і hairline 2×2 плитки (`gap-px`, `rounded-sm`, не shadcn Card).
- Плитки 01–04: Європа / СТО / Супровід / Луцьк. Іконки `LuGlobe`, `LuWrench`, `LuUsers`, `LuMapPin`.
- Видача — Луцьк, без «приїжджайте на майданчик».

## Хамелеон хедера
`app/globals.css`: `html:has(#about)` поруч із `#hero` / `#contact-atmosphere` (body navy, dark header, glass cap).
ShopNavbar читає `[data-header-surface=dark]` — на світлих секціях нижче хедер світлішає.

## i18n
`ServicesPage.aboutTitle`, `aboutLede`, `aboutRoute`, `aboutTiles.{europe,workshop,manager,lutsk}` у `messages/uk|en|de.json`.

## Lab
`components/dev/ui-lab-services-page.tsx` + hint у `ui-lab-catalog.ts` (title «Сторінка Про нас»).
