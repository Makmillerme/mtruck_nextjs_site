# /services #about — без LineFrame (2026-12-10)

Користувач: тонкі лінії по краях дублюють SVG атмосфери. DOM: 4× `svg.block.size-8.sm:size-14` у гріді `2rem / 3.5rem` — це `LineFrame corners="pair"` у `about-intro.tsx`.

## Зміна
Зняли обгортку `LineFrame`. Лишились `AboutLineField` (скоби + hatch) + `LineFocus` «ХТО МИ». UI Lab → AboutIntro підхоплює те саме.

Перевірка: `#about` `frameCornerCount: 0`, overlay 10 path, `hasFrameGrid: false`.
