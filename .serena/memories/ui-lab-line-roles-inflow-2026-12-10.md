# In-flow octilinear line roles (2026-12-10)

## Problem
`LineBoard` (`components/visual/octilinear-field.tsx`) is an **absolute SVG overlay**. Text/photo can sit on the stroke (see Lab «Ізоляція числа»). Do not use it when content must share space with lines.

## Canon
`components/visual/line-layout.tsx` — lines in document flow, not overlay.

- `LineCorner` — fixed SVG (viewBox 56). Display `size-8` / `sm:size-14` so 45° and chamfer never stretch. Diagonal pair from Скоби: TR+BL chamfer, TL+BR sharp.
- `LineFrame` — 9-slice grid. Corners own tracks; CSS `h-px`/`w-px` runs grow; content in the center cell. `connect` = full contour vs скоби. `inset="room"` (padded text) | `flush` (media, still off the stroke by the corner track).
- Grid tracks: `2rem` mobile, `3.5rem` from `sm`.
- `LineMark` — small TL chamfer beside copy (`size-7`).
- `LineRule` — title above; stepped hairline (tick → 45° → run) below.
- `LineRail` — left spine (TL + flex-1 + BL) unifies a section; children in the right column (`items-stretch`, `justify-start`).
- `LineFocus` — square + run + 45° tick, then stat copy.
- `LineSurface` — navy/paper field (same tones as LineBoard).

Engine still `lib/visual/octilinear-path.ts`. Overlay kits in Lab remain as ornament studies.

## Lab
Tab **Візуал та ефекти** → kit **Ролі ліній** (`RolesLivingDemo` in `components/dev/ui-lab-visual.tsx`): vocab 6-up + navy MAN TGX (rail+rule+flush photo+focus+CTA) + paper markers | contour quote.

## Not this
`/contact` `ContactLineField` = vanishing atmosphere. Homepage `#services` = CSS `border-border` / `divide-y`, not these primitives. Do not ship line-layout to production pages unless asked.
