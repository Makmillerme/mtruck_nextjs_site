# Known issues

## Radix overlay layout shift (2026-09-07, refined 2026-12-15)
Canon: `.cursor/rules/scrollbar-canon.mdc` (all viewports).
- Desktop (md+): `scrollbar-gutter: stable` + kill Radix body margin **and** `--removed-body-scroll-bar-size: 0px` (no double shrink on fixed chrome).
- Mobile: keep Radix margin; fixed `.site-header` / `.site-header-glass` → `right: var(--removed-body-scroll-bar-size)`.
- Thin scroll: `app-scroll` on Sheet / Dialog / AlertDialog / DropdownMenu / CommandList (+ filters, lightbox).

## False hydration mismatch: `data-cursor-ref` (2026-09-08)
Cursor IDE browser injects `data-cursor-ref`. Ignore when that is the only diff. Verify in a normal Chrome/Edge window.

## Reload flicker / scroll restore (fixed 2026-09-09)
Causes were: `scroll-behavior: smooth` + browser `scrollRestoration` (page animated from top to last Y); header `data-surface` only after `useEffect` (white glass on dark); catalog Suspense skeleton→cards; finder brand chips opacity 0→1; partnership header sitting on white body.

Fixes: `history.scrollRestoration="manual"` (beforeInteractive); CSS-first header (`:has(#hero|#partners)` + `data-surface`); `useLayoutEffect`; no homepage catalog skeleton; no finder intro fade; partnership overlaps navy like hero.
