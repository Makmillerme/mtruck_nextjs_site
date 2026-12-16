"use client";

import ContactForm from "@/components/contact-form";
import { useKnownPhone } from "@/components/cta/cta-inquiry";
import { isUsableStoredPhone } from "@/lib/phone-ua";

export default function CallbackCtaBody({
  eyebrow,
  title,
  subtitle,
  subtitleKnownPhone,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  subtitleKnownPhone: string;
}) {
  const knownPhone = useKnownPhone();
  const hasKnownPhone = Boolean(knownPhone && isUsableStoredPhone(knownPhone));

  return (
    <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
      <header className="min-w-0 lg:col-span-5">
        <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">
          {eyebrow}
        </p>
        <h2
          id="contact-heading"
          className="text-3xl font-black tracking-tight text-foreground md:text-4xl lg:text-[2.75rem] lg:leading-[1.12]"
        >
          {title}
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground lg:text-lg">
          {hasKnownPhone ? subtitleKnownPhone : subtitle}
        </p>
      </header>
      <div className="min-w-0 w-full lg:col-span-7 lg:pt-7">
        <ContactForm />
      </div>
    </div>
  );
}
