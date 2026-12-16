# Session 2026-12-15 — intro Separators

Canon homepage marketing bands (UI Lab «Сітка послуг» / Separator, не LineLayout):

| Section | Intro → content rule |
|---------|----------------------|
| `#services` | `Separator my-12 bg-border lg:my-16` |
| `#haul-directions` | той самий (вже був) |
| `#custom-order` | `Separator my-12 bg-background/15 lg:my-16` (navy) |

Не тягнути `LineRule`/`LineRail` на homepage без окремого запиту — Lab: CSS hairlines для services rhythm.

Зміни: `custom-order-section.tsx` + sync `ui-lab-homepage-close.tsx`.
