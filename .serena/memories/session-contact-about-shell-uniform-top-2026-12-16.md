# Contact = about shell + uniform page-top (2026-12-16)

## Contact
- Removed `ContactLineField` (yard/glow).
- Uses `AboutLineField` + `LineFrame corners="pair" inset="flush"`.
- Section classes aligned with `#about`: `-mt-14 overflow-hidden bg-[#061020] pt-16 lg:-mt-16 lg:pt-20`.

## Page-top (glass header)
Uniform under-header on marketing: home, services, contact, partnership, faq.
`-mt-14 pt-16 lg:-mt-16 lg:pt-20`
Rule: `.cursor/rules/page-top-clearance.mdc`
Catalog/PDP/account/admin — still below spacer.