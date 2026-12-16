"use client";

import ContactForm from "@/components/contact-form";
import { useKnownPhone } from "@/components/cta/cta-inquiry";
import { isUsableStoredPhone } from "@/lib/phone-ua";

export default function ContactSectionIntro({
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
    <div>
      <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">
        {eyebrow}
      </p>
      <h2
        id="contact-heading"
        className="text-balance text-3xl font-black tracking-tight text-foreground md:text-4xl lg:text-[2.75rem] lg:leading-[1.12]"
      >
        {title}
      </h2>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground lg:text-lg">
        {hasKnownPhone ? subtitleKnownPhone : subtitle}
      </p>
      <div className="mt-8">
        <ContactForm />
      </div>
    </div>
  );
}
