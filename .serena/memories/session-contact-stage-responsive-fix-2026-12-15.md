# Contact stage — desktop/tablet fix (2026-12-15)

Прибрано `lg:min-h-[700px] lg:flex lg:items-center` — через це на ~1226px секція була порожньою зліва після `lg:hidden` phone.

Тепер: висота від контенту; split з `md:grid-cols-12`; phone тільки mobile; top-align колонок.