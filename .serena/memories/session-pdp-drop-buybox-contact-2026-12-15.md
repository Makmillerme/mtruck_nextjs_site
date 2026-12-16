# PDP — removed buy-box contact strip (2026-12-15)

Removed phone / Telegram / hours under buy-box CTAs.

- Deleted `components/single-product/product-buy-box-contact.tsx`
- Dropped `contact` prop from `ProductBuyBox`
- Unwired from `app/[locale]/products/[id]/page.tsx` and UI Lab PDP

Contact remains in footer / dealer card / contact page — not duplicated under CTAs.