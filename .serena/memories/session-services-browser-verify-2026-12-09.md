# Browser verify /services (2026-12-09)

Tab: http://localhost:3000/services (Послуги | MTruck)

## Verdict
Composition OK end-to-end. No blocking bugs.

## Sections checked
1. **Hero** — split text + photo; chips `7–14 днів`, `DE · NL · BE`; h1 «Від імпорту до видачі».
2. **Sale bento** — photo card «Імпорт і продаж» + navy «Кредит і лізинг» + CTA «Переглянути каталог».
3. **Workshop** — «Підготовка на СТО» photo+pills; «Переобладнання» text + intentional navy square watermark `04` (no img by design).
4. **Advantages** — 01–04 strip (Гарантія / Швидкість / Підтримка / Європа).
5. **CTA** — navy band, photo, dual buttons catalog + contact; footer below.

## Notes
- All content images currently reuse `/images/hero.webp` (placeholder until dedicated assets).
- Sticky header OK; no broken sticky overlap in DOM (only header/toast fixed).
- Nav «Послуги» active pill OK.
