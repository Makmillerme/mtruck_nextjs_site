import { CtaInquiryTrigger } from "@/components/cta/cta-inquiry";
import SectionIntro from "@/components/section-intro";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import Image from "next/image";

type ServicesCtaProps = {
  eyebrow: string;
  title: string;
  lede: string;
  catalogLabel: string;
  contactLabel: string;
};

/** Navy CTA with photo panel + actions. */
/** Inset navy CTA card on light band — keeps footer visually separate. */
export default function ServicesCta({
  eyebrow,
  title,
  lede,
  catalogLabel,
  contactLabel,
}: ServicesCtaProps) {
  return (
    <section
      aria-labelledby="services-cta-heading"
      className="full-bleed scroll-mt-16 bg-background"
    >
      <div className="page-container py-16 md:py-24">
        <div
          data-header-surface="dark"
          className="grid items-stretch overflow-hidden rounded-sm bg-foreground text-background lg:grid-cols-12"
        >
          <div className="relative min-h-[220px] lg:col-span-5 lg:min-h-full">
            <Image
              src="/images/hero.webp"
              alt=""
              fill
              className="object-cover object-[65%_center]"
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
            <div className="absolute inset-0 bg-[#061020]/45" />
          </div>

          <div className="flex flex-col justify-center gap-8 p-6 sm:p-8 lg:col-span-7 lg:p-10">
            <SectionIntro
              id="services-cta-heading"
              layout="stack"
              align="start"
              tone="dark"
              eyebrow={eyebrow}
              title={title}
              lede={lede}
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild size="lg">
                <Link href="/products">{catalogLabel}</Link>
              </Button>
              <CtaInquiryTrigger variant="inverse" size="lg">
                {contactLabel}
              </CtaInquiryTrigger>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
