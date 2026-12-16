# Contact form button on navy (2026-12-16)

`[data-header-surface=dark]` remaps `--primary` to white (hero CTA plate).
White inquiry card nested in `#contact-atmosphere` inherited that → white-on-white submit.

Fix: card has `data-header-surface="light"` + globals reset of `--primary` / `--ring` to navy.
Tel CTA outside the card (on navy) stays white plate.