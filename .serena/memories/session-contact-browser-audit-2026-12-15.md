# /contact browser audit (2026-12-15)

Tab `localhost:3000/contact`.

| BP | Section h | Grid | Phone CTA | Notes |
|----|-----------|------|-----------|-------|
| 1236 desktop | 643, min-h auto | 12 col, items-start | hidden | yard SVG 11 paths; no overflow-x |
| 768 tablet | 596 | 12 col | display:none | 5/7 split OK |
| 390 mobile | 856 | 1 col | visible 48×350 | stack: copy → tel → form |

Form: known-phone, note required, submit disabled until note.
Visit strip: Луцьк. Privacy link visible on desktop.

Residual: left col shorter than form on md+ (expected); disabled submit looks muted grey.