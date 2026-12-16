"use client";

import { Input } from "@/components/ui/input";
import {
  applyUaPhoneInputChange,
  isEmptyUaPhoneInput,
  seedUaPhoneOnFocus,
  UA_PHONE_MASK_PREFIX,
  UA_PHONE_PLACEHOLDER,
} from "@/lib/phone-ua";
import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

type PhoneInputProps = Omit<
  ComponentProps<typeof Input>,
  "type" | "inputMode" | "autoComplete" | "onChange" | "value"
> & {
  value: string;
  onValueChange: (value: string) => void;
};

/**
 * UA phone field: mask shows as placeholder when idle;
 * on focus it becomes the active value (`+38 (0…`); on blur with only
 * the prefix it clears again so the placeholder returns.
 */
export default function PhoneInput({
  value,
  onValueChange,
  className,
  placeholder = UA_PHONE_PLACEHOLDER,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: PhoneInputProps) {
  return (
    <Input
      {...props}
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      className={cn("font-mono", className)}
      placeholder={placeholder}
      value={value}
      onFocus={(event) => {
        onValueChange(seedUaPhoneOnFocus(value));
        onFocus?.(event);
      }}
      onBlur={(event) => {
        if (isEmptyUaPhoneInput(value)) {
          onValueChange("");
        }
        onBlur?.(event);
      }}
      onKeyDown={(event) => {
        // Select-all + Backspace/Delete → clear to idle (placeholder shows).
        if (
          (event.key === "Backspace" || event.key === "Delete") &&
          event.currentTarget.selectionStart === 0 &&
          event.currentTarget.selectionEnd ===
            event.currentTarget.value.length &&
          event.currentTarget.value.length > 0
        ) {
          event.preventDefault();
          onValueChange("");
          return;
        }
        // Backspace at start of sticky prefix while focused → keep prefix.
        if (
          event.key === "Backspace" &&
          event.currentTarget.selectionStart === 0 &&
          event.currentTarget.selectionEnd === 0 &&
          isEmptyUaPhoneInput(value)
        ) {
          event.preventDefault();
          onValueChange(UA_PHONE_MASK_PREFIX);
          return;
        }
        onKeyDown?.(event);
      }}
      onChange={(event) => {
        onValueChange(applyUaPhoneInputChange(value, event.target.value));
      }}
    />
  );
}
