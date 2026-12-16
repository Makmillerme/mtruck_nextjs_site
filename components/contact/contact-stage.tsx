"use client";

import ContactForm from "@/components/contact-form";
import ContactLineField from "@/components/contact/contact-line-field";
import { useKnownPhone } from "@/components/cta/cta-inquiry";
import { Button } from "@/components/ui/button";
import { LineFrame } from "@/components/visual/line-layout";
import { isUsableStoredPhone } from "@/lib/phone-ua";
import { LuPhone } from "react-icons/lu";

type ContactStageProps = {
  eyebrow: string;
  title: string;
  lede: string;
  phoneCta: string;
  phoneHref: string;
  phoneValue: string;
  formTitle: string;
  formLede: string;
  formLedeKnownPhone: string;
};

/** Navy shell like #about (LineFrame + hatch plate), phone from layout context. */
export default function ContactStage({
  eyebrow,
  title,
  lede,
  phoneCta,
  phoneHref,
  phoneValue,
  formTitle,
  formLede,
  formLedeKnownPhone,
}: ContactStageProps) {
  const knownPhone = useKnownPhone();
  const hasKnownPhone = Boolean(knownPhone && isUsableStoredPhone(knownPhone));

  return (
    <section
      id="contact-atmosphere"
      aria-labelledby="contact-page-heading"
      data-header-surface="dark"
      className="full-bleed relative -mt-14 overflow-x-hidden overflow-y-hidden bg-[#061020] pt-16 text-background lg:-mt-16 lg:pt-20"
    >
      <ContactLineField />
      <div className="page-container relative z-10 w-full py-8 md:py-10">
        <LineFrame corners="pair" inset="flush" showFrom="md">
          <div className="grid min-w-0 grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-10 lg:gap-12">
            <div className="flex min-w-0 flex-col gap-5 sm:gap-6 md:col-span-5">
              <div>
                <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.22em] text-background/60">
                  {eyebrow}
                </p>
                <h1
                  id="contact-page-heading"
                  className="text-3xl font-black tracking-tight md:text-4xl lg:text-[2.75rem] lg:leading-[1.12]"
                >
                  {title}
                </h1>
                <p className="mt-4 max-w-md text-base leading-relaxed text-background/70 lg:text-lg">
                  {lede}
                </p>
              </div>

              <div className="w-full sm:w-auto md:hidden">
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <a href={phoneHref}>
                    <LuPhone className="size-4 shrink-0" aria-hidden />
                    <span className="font-mono tracking-wide">{phoneValue}</span>
                    <span className="sr-only">{phoneCta}</span>
                  </a>
                </Button>
              </div>
            </div>

            <div className="min-w-0 md:col-span-7">
              <div
                data-header-surface="light"
                className="rounded-sm border border-border bg-card p-5 text-card-foreground shadow-xl sm:p-6 md:p-7 lg:p-8"
              >
                <h2 className="text-xl font-black tracking-tight lg:text-2xl">
                  {formTitle}
                </h2>
                <p className="mt-2 mb-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mb-6 lg:text-base">
                  {hasKnownPhone ? formLedeKnownPhone : formLede}
                </p>
                <ContactForm
                  knownPhone={knownPhone}
                  inputId="contact-page-phone"
                  messageId="contact-page-note"
                />
              </div>
            </div>
          </div>
        </LineFrame>
      </div>
    </section>
  );
}
