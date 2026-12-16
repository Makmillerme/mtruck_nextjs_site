# Scrollbar + scroll-lock canon — all screens (2026-12-15)

Rule: `.cursor/rules/scrollbar-canon.mdc`.

## Look
`app-scroll` on Sheet, Dialog, AlertDialog, DropdownMenu (content+sub), CommandList.

## Lock
- Fixed header/glass always follow `--removed-body-scroll-bar-size`.
- md+: force that var to `0px` together with killing body margin (stable gutter).
- &lt; md: keep Radix margin + header `right: var(...)`.
