import AboutIntro from "@/components/services/about-intro";
import AdvantageStrip from "@/components/services/advantage-strip";
import SaleBento from "@/components/services/sale-bento";
import ServicesCta from "@/components/services/services-cta";
import ServicesHero from "@/components/services/services-hero";
import WorkshopRows from "@/components/services/workshop-rows";
import { getTranslations } from "next-intl/server";
import {
  LuBanknote,
  LuClock,
  LuGlobe,
  LuMapPin,
  LuPen,
  LuUsers,
  LuSettings2,
  LuShield,
  LuTruck,
  LuWrench,
} from "react-icons/lu";

const FEATURE_KEYS = ["f1", "f2", "f3", "f4"] as const;

export default async function ServicesPageContent() {
  const t = await getTranslations("ServicesPage");

  const features = (key: "sale" | "finance" | "workshop" | "refit") =>
    FEATURE_KEYS.map((f) => t(`items.${key}.features.${f}`));

  return (
    <>
      <AboutIntro
        eyebrow={t("aboutEyebrow")}
        title={t("aboutTitle")}
        lede={t("aboutLede")}
        kicker={t("aboutKicker")}
        sign={t("aboutSign")}
        tiles={[
          {
            key: "fleets",
            index: "01",
            icon: LuTruck,
            title: t("aboutTiles.fleets.title"),
            text: t("aboutTiles.fleets.text"),
          },
          {
            key: "inhouse",
            index: "02",
            icon: LuUsers,
            title: t("aboutTiles.inhouse.title"),
            text: t("aboutTiles.inhouse.text"),
          },
          {
            key: "talk",
            index: "03",
            icon: LuPen,
            title: t("aboutTiles.talk.title"),
            text: t("aboutTiles.talk.text"),
          },
          {
            key: "home",
            index: "04",
            icon: LuMapPin,
            title: t("aboutTiles.home.title"),
            text: t("aboutTiles.home.text"),
          },
        ]}
      />

      <ServicesHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        lede={t("subtitle")}
      />

      <SaleBento
        groupLabel={t("groups.commerce")}
        groupHint={t("groups.commerceHint")}
        catalogLabel={t("ctaCatalog")}
        sale={{
          index: "01",
          icon: LuTruck,
          title: t("items.sale.title"),
          description: t("items.sale.description"),
          body: t("items.sale.body"),
          features: features("sale"),
        }}
        finance={{
          index: "02",
          icon: LuBanknote,
          title: t("items.finance.title"),
          description: t("items.finance.description"),
          body: t("items.finance.body"),
          features: features("finance"),
        }}
      />

      <WorkshopRows
        groupLabel={t("groups.workshop")}
        groupHint={t("groups.workshopHint")}
        workshop={{
          index: "03",
          icon: LuWrench,
          title: t("items.workshop.title"),
          description: t("items.workshop.description"),
          body: t("items.workshop.body"),
          features: features("workshop"),
        }}
        refit={{
          index: "04",
          icon: LuSettings2,
          title: t("items.refit.title"),
          description: t("items.refit.description"),
          body: t("items.refit.body"),
          features: features("refit"),
        }}
      />

      <AdvantageStrip
        eyebrow={t("advantagesEyebrow")}
        title={t("advantagesTitle")}
        lede={t("advantagesLede")}
        items={[
          {
            key: "guarantee",
            icon: LuShield,
            title: t("advantages.guarantee.title"),
            description: t("advantages.guarantee.description"),
          },
          {
            key: "speed",
            icon: LuClock,
            title: t("advantages.speed.title"),
            description: t("advantages.speed.description"),
          },
          {
            key: "support",
            icon: LuUsers,
            title: t("advantages.support.title"),
            description: t("advantages.support.description"),
          },
          {
            key: "europe",
            icon: LuGlobe,
            title: t("advantages.europe.title"),
            description: t("advantages.europe.description"),
          },
        ]}
      />

      <ServicesCta
        eyebrow={t("ctaEyebrow")}
        title={t("ctaTitle")}
        lede={t("ctaSubtitle")}
        catalogLabel={t("ctaCatalog")}
        contactLabel={t("ctaContact")}
      />
    </>
  );
}
