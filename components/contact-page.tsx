import ContactStage from "@/components/contact/contact-stage";
import ContactVisit from "@/components/contact/contact-visit";
import { getSiteSettings } from "@/lib/site/settings";
import { getTranslations } from "next-intl/server";

/** Static RSC — known phone comes from layout → Providers (no second session/DB round-trip). */
export default async function ContactPageContent() {
  const t = await getTranslations("ContactPage");
  const site = await getSiteSettings();

  return (
    <>
      <ContactStage
        eyebrow={t("eyebrow")}
        title={t("title")}
        lede={t("subtitle")}
        phoneCta={t("phoneCta")}
        phoneHref={site.phoneHref}
        phoneValue={site.phoneDisplay}
        formTitle={t("formTitle")}
        formLede={t("formLede")}
        formLedeKnownPhone={t("formLedeKnownPhone")}
      />
      <ContactVisit
        eyebrow={t("visitEyebrow")}
        title={t("visitTitle")}
        lede={t("visitLede")}
        address={{
          label: t("address.label"),
          value: site.address,
        }}
        hours={{
          label: t("hours.label"),
          value: site.hours,
        }}
        email={{
          label: t("email.label"),
          value: site.email,
          href: site.emailHref,
        }}
      />
    </>
  );
}
