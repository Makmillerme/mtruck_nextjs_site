"use client";

import FormContainer from "@/components/form/FormContainer";
import PhoneInput from "@/components/form/phone-input";
import { useKnownPhone } from "@/components/cta/cta-inquiry";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { isCompleteUaPhone, isUsableStoredPhone } from "@/lib/phone-ua";
import { submitCallbackInquiryAction } from "@/utils/actions";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { LuLoader } from "react-icons/lu";

function SubmitCallbackButton({
  label,
  disabled,
}: {
  label: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  const isDisabled = Boolean(disabled) || pending;

  return (
    <Button
      type="submit"
      size="lg"
      disabled={isDisabled}
      className="w-full shrink-0 disabled:pointer-events-none disabled:opacity-100 disabled:bg-muted disabled:text-muted-foreground disabled:hover:bg-muted"
    >
      {pending ? (
        <LuLoader className="size-4 animate-spin" aria-hidden />
      ) : null}
      {label}
    </Button>
  );
}

function ConsentNote() {
  const t = useTranslations("ContactSection");

  return (
    <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
      {t.rich("privacy", {
        privacy: (chunks) => (
          <Link
            href="/privacy"
            className="font-medium text-foreground underline-offset-2 hover:underline"
          >
            {chunks}
          </Link>
        ),
      })}
    </p>
  );
}

export default function ContactForm({
  inputId = "callback-phone",
  messageId = "callback-note",
  onSuccess,
  productId,
  productName,
  productCode,
  defaultNote = null,
  knownPhone = null,
}: {
  inputId?: string;
  messageId?: string;
  onSuccess?: () => void;
  productId?: string | null;
  productName?: string | null;
  productCode?: string | null;
  /** Shown in the message field so the buyer can edit it before sending. */
  defaultNote?: string | null;
  /** Optional override; defaults to layout `useKnownPhone()`. */
  knownPhone?: string | null;
} = {}) {
  const t = useTranslations("ContactSection");
  const contextPhone = useKnownPhone();
  const trimmedKnown = (knownPhone ?? contextPhone)?.trim() || "";
  const hasKnownPhone = Boolean(trimmedKnown) && isUsableStoredPhone(trimmedKnown);

  const [phone, setPhone] = useState("");
  const [note, setNote] = useState(defaultNote ?? "");

  useEffect(() => {
    setNote(defaultNote ?? "");
  }, [defaultNote]);

  const canSubmit = hasKnownPhone || isCompleteUaPhone(phone);

  return (
    <FormContainer
      action={submitCallbackInquiryAction}
      onSuccess={() => onSuccess?.()}
      className="grid gap-4"
    >
      {productId ? (
        <input type="hidden" name="productId" value={productId} />
      ) : null}
      {productName ? (
        <input type="hidden" name="productName" value={productName} />
      ) : null}
      {productCode ? (
        <input type="hidden" name="productCode" value={productCode} />
      ) : null}
      {hasKnownPhone ? (
        <input type="hidden" name="phone" value={trimmedKnown} />
      ) : (
        <PhoneInput
          id={inputId}
          name="phone"
          required
          placeholder={t("phonePlaceholder")}
          aria-label={t("phone.label")}
          value={phone}
          onValueChange={setPhone}
        />
      )}
      <Textarea
        id={messageId}
        name="note"
        rows={4}
        maxLength={2000}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder={t("messagePlaceholder")}
        aria-label={t("messageLabel")}
        className="min-h-[6rem] resize-y"
      />
      <div className="grid gap-3">
        <SubmitCallbackButton label={t("submit")} disabled={!canSubmit} />
        <ConsentNote />
      </div>
    </FormContainer>
  );
}
