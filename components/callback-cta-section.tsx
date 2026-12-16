import CallbackCtaBody from "@/components/callback-cta-body";
import { getTranslations } from "next-intl/server";

/** Homepage #contact — static RSC; phone from layout context inside body. */
export default async function CallbackCtaSection() {
  const t = await getTranslations("ContactSection");

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="full-bleed scroll-mt-16 bg-secondary"
    >
      <div className="page-container py-16 md:py-24">
        <CallbackCtaBody
          eyebrow={t("eyebrow")}
          title={t("title")}
          subtitle={t("subtitle")}
          subtitleKnownPhone={t("subtitleKnownPhone")}
        />
      </div>
    </section>
  );
}
