/** Ukrainian mobile input helpers: display `+38 (0XX) XXX XX XX`. */

/** Sticky mask prefix — never erased by backspace while focused. */
export const UA_PHONE_MASK_PREFIX = "+38 (0";

/** Idle hint (placeholder) when the field has no real number. */
export const UA_PHONE_PLACEHOLDER = "+38 (0XX) XXX XX XX";

export function phoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

/** National 10 digits starting with 0 (0XXXXXXXXX). */
function toNational0(digits: string): string {
  let d = digits;
  // 380… → keep trunk 0 from the country+trunk cluster (slice 2, not 3).
  if (d.startsWith("380")) d = d.slice(2);
  else if (d.startsWith("38")) d = d.slice(2);
  if (d.length > 0 && !d.startsWith("0")) d = `0${d}`;
  return d.slice(0, 10);
}

/** Format national digits (0XXXXXXXXX) as display mask. Prefix always stays. */
export function formatUaPhoneFromNational(nationalRaw: string): string {
  let national = nationalRaw.replace(/\D/g, "").slice(0, 10);
  if (!national.startsWith("0")) {
    national = national ? `0${national}` : "0";
  }
  national = national.slice(0, 10);

  let out = "+38 (" + national.slice(0, Math.min(3, national.length));
  if (national.length < 3) return out;
  out += ")";
  if (national.length === 3) return out;

  out += " " + national.slice(3, Math.min(6, national.length));
  if (national.length <= 6) return out;

  out += " " + national.slice(6, Math.min(8, national.length));
  if (national.length <= 8) return out;

  out += " " + national.slice(8, 10);
  return out;
}

/** Format as `+38 (0XX) XXX XX XX` while typing. */
export function formatUaPhoneDisplay(input: string): string {
  return formatUaPhoneFromNational(toNational0(phoneDigits(input)));
}

/** True when only the sticky prefix / trunk 0 is present (no real subscriber digits). */
export function isEmptyUaPhoneInput(value: string): boolean {
  const national = toNational0(phoneDigits(value));
  return national.length <= 1; // "" or "0"
}

/**
 * Apply raw input change with sensible backspace:
 * deleting punctuation removes the previous digit instead of getting stuck.
 * Never erases below `+38 (0`.
 */
export function applyUaPhoneInputChange(
  previous: string,
  next: string
): string {
  if (!next.trim()) return UA_PHONE_MASK_PREFIX;

  const prevNational = toNational0(phoneDigits(previous));
  const nextNational = toNational0(phoneDigits(next));

  // Backspace/delete removed only formatting → drop one digit after trunk 0.
  if (
    next.length < previous.length &&
    nextNational.length >= prevNational.length &&
    prevNational.length > 1
  ) {
    return formatUaPhoneFromNational(prevNational.slice(0, -1));
  }

  // Below trunk 0 → clamp to sticky prefix.
  if (nextNational.length <= 1) return UA_PHONE_MASK_PREFIX;

  return formatUaPhoneFromNational(nextNational);
}

/** Empty / prefix-only field on focus → seed sticky mask. */
export function seedUaPhoneOnFocus(current: string): string {
  if (isEmptyUaPhoneInput(current)) return UA_PHONE_MASK_PREFIX;
  return formatUaPhoneDisplay(current);
}

/** Complete UA mobile: 380 + 9 subscriber digits. */
export function isCompleteUaPhone(value: string): boolean {
  return /^380\d{9}$/.test(phoneDigits(value));
}

/** Loose check for known cabinet numbers already stored. */
export function isUsableStoredPhone(value: string): boolean {
  const d = phoneDigits(value);
  if (/^380\d{9}$/.test(d)) return true;
  if (/^0\d{9}$/.test(d)) return true;
  if (/^\d{9,12}$/.test(d)) return true;
  return false;
}
