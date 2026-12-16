# Notification click navigation race (2026-12-16)

## Symptom
Click bell item / «Усі заявки» → no navigation (or flash to inquiries then snap back to previous admin page). Hard reload briefly shows inquiries then jumps back.

## Cause
Next.js 16.3.1 action-queue race: `Link` navigation concurrent with `markCallbackInquiriesReadAction` / `markOrderRequestReadAction` that call `revalidatePath('/', 'layout')` → discarded action settles with pre-nav state and reverts URL. Fixed upstream in 16.3.3 (#95391); we are on 16.3.1.

## Fix
- `NotificationsButton`: soft-nav `router.push` only + optimistic badge; **no** mark-read on click (destination pages already mark: inquiries mount, sales `?edit=`).
- Mark-read actions: `revalidatePath` moved into `after()` to reduce router race when still called from inquiries page.
