# UI Lab — Візуал та ефекти (2026-12-10)

## Tab
`LAB_CATEGORIES` id `visual`, label **Візуал та ефекти**.
Перша секція: `line-ornament` («Лінії») — `components/dev/ui-lab-visual.tsx`.
Сюди ж пізніше додавати інші ефекти (grain, glow), не в layout/brand.

## Grammar
Octilinear hairlines only: **0° / 45° / 90°**.
Corners:
- `sharp` — вістря
- `round` — геометричний Q-fillet у path (не `stroke-linejoin`, на 1px він невидимий)
- `chamfer` — 45° зріз **лише на 90°** (інакше ланка вийде не octilinear)

Engine: `lib/visual/octilinear-path.ts`
SVG: `components/visual/octilinear-field.tsx` (`LineBoard`, `Hairline`, `HairMark`)

## Kits in Lab
**Сітка послуг** — homepage `#services` (`components/services-section.tsx`): `border-border` / `lg:border-r` / `divide-y divide-border`. Not SVG.
Граматика кута · підкреслення · виноска · скоби · обвід із вирізом · обхват CTA · ізоляція числа · поле-рейка · поле-плато.

## Not this
`/contact` `ContactLineField` is a **vanishing/perspective** atmosphere — do not reuse for these kits and do not replace contact with octilinear unless asked.
