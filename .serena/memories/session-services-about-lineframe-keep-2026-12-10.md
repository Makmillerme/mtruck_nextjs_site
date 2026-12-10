# /services #about — LineFrame лишається, дубль атмосфери знято (2026-12-10)

Користувач: не треба було видаляти 4 SVG `LineFrame`. «Тонкі лінії по краях, які дублюють наші SVG» = скоби `aboutAtmosphere` (tl/tr/bl/br), не кути канону.

## Зараз
- `about-intro`: знову `LineFrame corners="pair" inset="flush"` + `LineFocus`
- `aboutAtmosphere`: лише hatch 45° справа; без скоб, rail, girder, marks

DOM: 4× `svg.block.size-8`, overlay 6 hatch, 0 corner duplicates.
