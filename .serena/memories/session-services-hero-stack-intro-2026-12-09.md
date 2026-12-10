# Services hero SectionIntro stack fix (2026-12-09)

## Bug
`ServicesHero` / `ServicesCta` nested chessboard `SectionIntro` (`lg:grid-cols-12`) inside a narrow grid column (`lg:col-span-5/7`). Lede sat beside title, overflowed column, overlapped photo, caused ~4px page horizontal scroll.

## Fix
- `SectionIntro`: new `layout?: "chessboard" | "stack"` (default chessboard).
- `stack` = vertical flex column for narrow rails.
- `ServicesHero` + `ServicesCta` use `layout="stack"`.

## Verified
Hero/CTA no header overflow; `document.scrollWidth` no longer exceeds viewport.
