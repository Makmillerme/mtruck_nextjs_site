"use client";

import FormContainer from "@/components/form/FormContainer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitPartnershipInquiryAction } from "@/utils/actions";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { LuLoader } from "react-icons/lu";

const fieldClass =
  "border-background/20 bg-background/10 text-background placeholder:text-background/50 focus-visible:border-primary focus-visible:ring-primary";

const emailOk = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

function SubmitInquiryButton({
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
      className="w-full disabled:pointer-events-none disabled:opacity-100 disabled:bg-muted disabled:text-muted-foreground disabled:hover:bg-muted"
    >
      {pending ? (
        <LuLoader className="size-4 animate-spin" aria-hidden />
      ) : null}
      {label}
    </Button>
  );
}

export default function PartnershipForm() {
  const t = useTranslations("PartnershipSection");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");

  const canSubmit = useMemo(() => {
    return (
      name.trim().length >= 2 &&
      emailOk(email) &&
      company.trim().length >= 2 &&
      message.trim().length >= 10
    );
  }, [name, email, company, message]);

  return (
    <FormContainer action={submitPartnershipInquiryAction}>
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="partner-name" className="text-background/70">
              {t("name")}
            </Label>
            <Input
              id="partner-name"
              name="name"
              required
              autoComplete="name"
              placeholder={t("namePlaceholder")}
              className={fieldClass}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="partner-email" className="text-background/70">
              {t("email")}
            </Label>
            <Input
              id="partner-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder={t("emailPlaceholder")}
              className={fieldClass}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="partner-company" className="text-background/70">
            {t("company")}
          </Label>
          <Input
            id="partner-company"
            name="company"
            required
            autoComplete="organization"
            placeholder={t("companyPlaceholder")}
            className={fieldClass}
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="partner-message" className="text-background/70">
            {t("message")}
          </Label>
          <Textarea
            id="partner-message"
            name="message"
            required
            rows={4}
            placeholder={t("messagePlaceholder")}
            className={`${fieldClass} resize-none`}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>
        <SubmitInquiryButton label={t("submit")} disabled={!canSubmit} />
      </div>
    </FormContainer>
  );
}
