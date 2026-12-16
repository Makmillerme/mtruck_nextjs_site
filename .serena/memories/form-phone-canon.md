# Form phone + empty-submit canon

## PhoneInput UX
- Idle: value `""`, placeholder `UA_PHONE_PLACEHOLDER` (`+38 (0XX) XXX XX XX`) — looks like a field hint
- Focus: seeds sticky `+38 (0` as real value
- Blur with prefix-only → clear to `""` so placeholder returns
- Backspace never erases below `+38 (0` while editing; Select-all+Delete clears to idle

## Helpers (`lib/phone-ua.ts`)
- `UA_PHONE_MASK_PREFIX`, `UA_PHONE_PLACEHOLDER`
- `applyUaPhoneInputChange`, `isEmptyUaPhoneInput`, `isCompleteUaPhone`, `isUsableStoredPhone`

## Account settings
- Empty/prefix-only submits `""` → clears primary phone

## Admin additional phones
- Trash + confirm; soft-patch via `onUserPatched`
