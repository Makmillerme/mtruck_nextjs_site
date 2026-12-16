# Page top clearance audit (2026-12-16)

Canon: `-mt-14 pt-16 lg:-mt-16 lg:pt-20` on marketing first folds (+ `data-header-surface="dark"` when navy/dark).

## OK (nav marketing)
| Route | First fold | Canon | Dark attr |
| / | `#hero` Hero | yes | yes |
| /services | `#about` about-intro | yes | yes |
| /contact | `#contact-atmosphere` | yes | yes |
| /partnership | `#partners` | yes | yes |
| /faq | `#faq` | yes | light (bg-secondary) |

## Out of scope (normal flow under spacer)
Catalog `/products`, PDP, account, favorites, orders, admin, reviews.

## Special
- Auth: AuthPageShell — no `-mt` by design (fills under spacer).
- `/privacy` `/terms`: PlaceholderPage — no full-bleed; CSS `main:not(:has(.full-bleed)) > .page-container` padding-top.
- `/about`: legacy stub (not in siteNav); same inner-page padding, not hero canon.
- `/contacts` → redirect `/contact`.
