## PDP trust / contact / deal sections (updated 2026-11-27)

### Buy-box
- No contact strip under CTAs (removed 2026-12-15 — phone/Telegram/hours were duplicative)
- **No** compact trust chip strip — conditions live only in `#product-terms`
- Dealer: `ProductDealerCard` — адреса Луцьк (тимчасово), Telegram + inquiry, без tel-кнопки
- Financing summary: mobile row (facts left / monthly right); lg column end-aligned

### Section order on PDP
1. Details tabs (опис / характеристики / комплектація)
2. **FinancingCalculator** (`#financing`) — immediately after tabs
3. ProductTermsSection
4. ProductHowtoSection
5. ProductDealerCard
6. Related

### Shared
- `lib/site-contact.ts` → `SITE_TELEGRAM_URL`