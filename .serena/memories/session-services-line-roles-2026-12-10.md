# Line engine continuous stroke + /services trim (2026-12-10)

## Engine
`octilinearPath` `corner` may be a list: open path maps onto interior vertices. Example LineRail: `corner: ["sharp", "chamfer"]`.

`LineRail` / `LineRule` are **one SVG, one path** (ResizeObserver sizes viewBox in px so 45°/chamfer stay true). No CSS `h-px` spliced onto corner SVGs — that caused overlapping caps.

## /services
- Hero stats: plain mono, no LineFocus. Photo: no LineFrame.
- Hero copy: still LineRail (now a single U-path, TL sharp, BL chamfer).
- Workshop/refit: photos and «04» unframed. Feature pills restored. Title `LineRule` kept as one stepped path.
- Advantages: `LineFrame corners="pair"` — TR+BL chamfer, TL+BR sharp.
