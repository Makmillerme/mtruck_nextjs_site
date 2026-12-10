import ContactStage from "@/components/contact/contact-stage";
import ContactVisit from "@/components/contact/contact-visit";
import { fetchSessionPrimaryPhone } from "@/lib/user-phone";
import { getTranslations } from "next-intl/server";

export default async function ContactPageContent() {
  const [t, knownPhone] = await Promise.all([
    getTranslations("ContactPage"),
    fetchSessionPrimaryPhone(),
  ]);

  const formLede = knownPhone?.trim()
    ? t("formLedeKnownPhone")
    : t("formLede");

  return (
    <>
      <ContactStage
        eyebrow={t("eyebrow")}
        title={t("title")}
        lede={t("subtitle")}
        phoneCta={t("phoneCta")}
        phoneHref={t("phone.href")}
        phoneValue={t("phone.value")}
        telegramCta={t("telegramCta")}
        formTitle={t("formTitle")}
        formLede={formLede}
        knownPhone={knownPhone}
      />
      <ContactVisit
        eyebrow={t("visitEyebrow")}
        title={t("visitTitle")}
        lede={t("visitLede")}
        address={{
          label: t("address.label"),
          value: t("address.value"),
        }}
        hours={{
          label: t("hours.label"),
          value: t("hours.value"),
        }}
        email={{
          label: t("email.label"),
          value: t("email.value"),
          href: t("email.href"),
        }}
      />
    </>
  );
}
