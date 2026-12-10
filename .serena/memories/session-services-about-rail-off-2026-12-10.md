# /services #about — лінія через заголовок (2026-12-10)

Користувач на `/services`: лінія через «ПРО НАС / Ми — MTruck» лишилась як була.

Попередня спроба зняла 45° `girder`, але видима риска — вертикальна `rail` (`M 100 64 L 100 578`) крізь ліву колонку заголовка.

## Зараз у `aboutAtmosphere`
- Скоби tl/tr/bl/br
- Hatch 45° справа (wide) / hatch-m (narrow)
- **Немає** `rail` і **немає** `girder`
- LineFrame, LineFocus «ХТО МИ», плитки — без змін

Перевірка DOM: overlay SVG 10 path, `hasVerticalRail: false`. Скрін вікна Grok Build був hidden.
