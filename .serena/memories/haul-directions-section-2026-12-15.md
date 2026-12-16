# Haul directions (2026-12-15)

Homepage `#haul-directions` — `components/haul-directions-section.tsx`.

**Суть:** «Що ми возимо» — три категорії: вантажні · причепи · спецтехніка. Перед `#custom-order`.

**Band:** `bg-secondary`. **Увага:** у light theme `--border` === `--secondary` → `bg-border` на secondary **невидимий**. Канон hairlines тут: `bg-foreground/10` (Separator + `md:gap-px md:bg-foreground/10`).

**Intro → content:** `Separator my-12 bg-foreground/10 lg:my-16` (ритм як Services).

**Сітка:** `md:grid-cols-3`; фото `h-56` → `sm:h-64` → `md:h-72` → `lg:h-[32rem]`; `li` `bg-secondary`, figure `bg-background`.

**Chessboard:** `align=start`. Custom Order після — `align=end`.
