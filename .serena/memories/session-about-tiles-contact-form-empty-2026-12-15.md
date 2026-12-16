# About tiles + ContactForm empty guard (2026-12-15)

## Tiles canon
`#about` tiles aligned with AdvantageStrip: `gap-4`, `p-5 sm:p-6`, index `text-3xl` / `text-background/25`, title `font-black`, body `mt-auto`.
Hairline: about `bg-white/10` on navy; advantage `bg-foreground/10` on secondary.

## ContactForm
- Submit disabled only without valid phone (`/^\+?[\d\s()-]{10,20}$/`). Known cabinet phone = can submit without note.
- Guest: phone required; note optional.
- Disabled look: solid `bg-muted` (not `opacity-50` ghost text).
- Button `size="lg"`; consent under button.
- `#contact-atmosphere`: `overflow-x-clip`.
