# Homepage IA (2026-09-10)

1. Hero (navy) — CTA «Замовити техніку» → `#custom-order`, secondary «Зв'язатися з нами» → `#contact`.
2. CatalogBlock `#catalog` / `#inventory` — `bg-secondary` pastel
3. ServicesSection `#services` — white editorial
4. CustomOrderSection `#custom-order` — navy roadmap; centered `Button default` (white plate) to `#contact`
5. HaulDirectionsSection `#haul-directions` — white equal triptych (вантажні / причепи / спецтехніка), before Custom Order (`mem:haul-directions-section-2026-12-15`)

Section titles chessboard on lg via `mem:section-intro-chessboard-2026-09`: Catalog left, Services right, HaulDirections left, CustomOrder right, Contact left+form.
6. CallbackCtaSection `#contact` — compact pastel form (`components/callback-cta-section.tsx` + `contact-form.tsx`)
7. Footer — navy `bg-foreground` (see `mem:marketing-footer-design-spec-2026-09`)

Color rhythm: navy → pastel → white → navy → white → pastel → navy.

`/contact` is a separate page: same form + text facts, no fake map (`components/contact-section.tsx`).

`main` has **no** `pb-16` — that used to leave a white strip under the pastel CTA before the navy footer.

## Product principle
Homepage sections stay short/teaser. Full detail on dedicated pages.

## Status (2026-09-11)
**CLOSED** — layout, rhythm, intros, finder chrome, sales lookbook, compact CTA. See `mem:homepage-closed-2026-09`. Do not add homepage sections. Leftover furniture cards / mock counts / case photos / `/services` page are catalog or inner-page work.
