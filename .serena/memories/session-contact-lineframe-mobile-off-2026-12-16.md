# Contact LineFrame mobile (2026-12-16)

## Bug
`showFrom="md"` used `hidden md:block` on corners → `display:none` removed them from the 3×3 grid → content auto-placed into a **0-width** corner track → horizontal page overflow (КОНТАКТИ bleeding, footer clipped).

## Fix
- Corners stay in grid; mute with `opacity-0 md:opacity-100` (never `hidden`).
- Tracks still collapse: `FRAME_GRID_FROM_MD` zero gutters below md.
- Contact stage inner grid: `min-w-0 grid-cols-1`.
- Section/footer: `overflow-x-hidden` safety; visit list `grid-cols-1`.
