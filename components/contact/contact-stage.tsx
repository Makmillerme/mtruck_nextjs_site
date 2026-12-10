import ContactForm from "@/components/contact-form";
import ContactLineField from "@/components/contact/contact-line-field";
import { Button } from "@/components/ui/button";
import { SITE_TELEGRAM_URL } from "@/lib/site-contact";
import { FaTelegram } from "react-icons/fa";
import { LuPhone } from "react-icons/lu";

type ContactStageProps = {
  eyebrow: string;
  title: string;
  lede: string;
  phoneCta: string;
  phoneHref: string;
  phoneValue: string;
  telegramCta: string;
  formTitle: string;
  formLede: string;
  knownPhone?: string | null;
};

/** Overlay inquiry card on a navy octilinear yard (no map). */
export default function ContactStage({
  eyebrow,
  title,
  lede,
  phoneCta,
  phoneHref,
  phoneValue,
  telegramCta,
  formTitle,
  formLede,
  knownPhone = null,
}: ContactStageProps) {
  return (
    <section
      id="contact-atmosphere"
      aria-labelledby="contact-page-heading"
      className="full-bleed relative -mt-14 flex min-h-[600px] items-center overflow-hidden bg-[#061020] pt-16 lg:-mt-16 lg:min-h-[700px] lg:pt-20"
    >
      <ContactLineField />

      <div className="relative z-10 page-container w-full">
        <div className="grid w-full items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col gap-6 text-background lg:col-span-5">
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

            <div
              data-header-surface="dark"
              className="flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            >
              <Button asChild size="lg">
                <a href={phoneHref}>
                  <LuPhone className="size-4 shrink-0" aria-hidden />
                  <span className="font-mono tracking-wide">{phoneValue}</span>
                  <span className="sr-only">{phoneCta}</span>
                </a>
              </Button>
              <Button asChild variant="inverse" size="lg">
                <a
                  href={SITE_TELEGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaTelegram className="size-4 shrink-0" aria-hidden />
                  {telegramCta}
                </a>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-sm border border-border bg-card p-6 text-card-foreground shadow-xl sm:p-8">
              <h2 className="text-xl font-black tracking-tight lg:text-2xl">
                {formTitle}
              </h2>
              <p className="mt-2 mb-6 max-w-xl text-sm leading-relaxed text-muted-foreground lg:text-base">
                {formLede}
              </p>
              <ContactForm
                knownPhone={knownPhone}
                inputId="contact-page-phone"
                messageId="contact-page-note"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
