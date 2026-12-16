# Contact (updated 2026-12-15)

Form: `components/contact-form.tsx` (homepage + overlay card). Gap `gap-4`.

## Homepage `#contact` — `CallbackCtaSection`

- Band: `bg-secondary`, `scroll-mt-16`.
- Grid: `items-start gap-10 lg:grid-cols-12 lg:gap-16` (не `items-end`).
- Title col: `min-w-0 lg:col-span-5` — mono eyebrow + black title (без `text-balance`) + lede; tokens як SectionIntro.
- Form col: `min-w-0 w-full lg:col-span-7 lg:pt-7` — **без** `max-w-xl`: на wide форма заповнює всю 7-кол (інакше лишається ~576px і «не росте»). `pt-7` на lg вирівнює з h2 під eyebrow.
- Не фліпати (title left / form right).
- Home shell: `--shell-home: 1920px`.

## `/contact` page

Overlay stage — OSM map full-bleed + inquiry card + tel/Telegram; then light visit strip. Map: `lib/contact-map.ts` OSM embed (Kyiv). Attribution required.
