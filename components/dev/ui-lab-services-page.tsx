"use client";

import AboutIntro from "@/components/services/about-intro";
import AdvantageStrip from "@/components/services/advantage-strip";
import SaleBento from "@/components/services/sale-bento";
import ServicesCta from "@/components/services/services-cta";
import ServicesHero from "@/components/services/services-hero";
import WorkshopRows from "@/components/services/workshop-rows";
import {
  LuBanknote,
  LuClock,
  LuMapPin,
  LuPen,
  LuUsers,
  LuShield,
  LuSettings2,
  LuTruck,
  LuWrench,
} from "react-icons/lu";

/** Canon composition sample for `/services`. */
export default function UiLabServicesPage() {
  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-sm border border-border">
        <AboutIntro
          eyebrow="Про нас"
          title="Ми — MTruck"
          lede="Українська компанія комерційного транспорту. Працюємо з бізнесом, якому потрібна техніка в роботу."
          kicker="Хто ми"
          sign="MTruck · Луцьк"
          tiles={[
            {
              key: "fleets",
              index: "01",
              icon: LuTruck,
              title: "Для парків",
              text: "Перевізники, агро, будівництво й сервіс.",
            },
            {
              key: "inhouse",
              index: "02",
              icon: LuUsers,
              title: "Одна відповідальність",
              text: "Не дошка оголошень і не ланцюг перекупів.",
            },
            {
              key: "talk",
              index: "03",
              icon: LuPen,
              title: "Мова техніки",
              text: "Пробіг, рама, надбудова, економіка парку.",
            },
            {
              key: "home",
              index: "04",
              icon: LuMapPin,
              title: "Луцьк, Україна",
              text: "База компанії. Огляд — за домовленістю з менеджером.",
            },
          ]}
        />
        <ServicesHero
          eyebrow="Послуги"
          title="Від імпорту до видачі"
          lede="Спліт-hero: копірай + фото."
        />
        <SaleBento
          groupLabel="Продаж"
          groupHint="Широка панель + navy finance rail."
          catalogLabel="Каталог"
          sale={{
            index: "01",
            icon: LuTruck,
            title: "Імпорт і продаж",
            description: "Техніка з Європи — з майданчика або під запит.",
            body: "Відбір за історією, станом і документами.",
            features: ["Підбір у ЄС", "Митниця", "Видача", "Менеджер"],
          }}
          finance={{
            index: "02",
            icon: LuBanknote,
            title: "Кредит і лізинг",
            description: "Супровід фінансування під парк.",
            body: "Орієнтовний платіж на сторінці авто.",
            features: ["Кредит", "Лізинг", "Гнучкий внесок", "Документи"],
          }}
        />
        <WorkshopRows
          groupLabel="Підготовка"
          groupHint="Горизонтальні ряди, не картки."
          workshop={{
            index: "03",
            icon: LuWrench,
            title: "Підготовка на СТО",
            description: "Діагностика й підготовка перед видачею.",
            body: "Машина, готова до лінії.",
            features: ["Діагностика", "Рідини", "Ходова", "ТО"],
          }}
          refit={{
            index: "04",
            icon: LuSettings2,
            title: "Переобладнання",
            description: "Адаптація під бізнес.",
            body: "Кузов, надбудова, комплектація.",
            features: ["Кузов", "Кабіна", "Спека", "QA"],
          }}
        />
        <AdvantageStrip
          eyebrow="Чому MTruck"
          title="Чому обирають нас"
          lede="Stat-strip без рамок-квадратів."
          items={[
            {
              key: "g",
              icon: LuShield,
              title: "Гарантія",
              description: "Юридична чистота угоди.",
            },
            {
              key: "s",
              icon: LuClock,
              title: "Швидкість",
              description: "7–14 днів типовий імпорт.",
            },
          ]}
        />
        <ServicesCta
          eyebrow="Далі"
          title="Каталог або заявка"
          lede="Inset navy-картка на світлому фоні — футер окремо."
          catalogLabel="Каталог"
          contactLabel="Звʼязатись"
        />
      </div>

      <p className="text-sm text-muted-foreground">
        Композиція: navy «Про нас» (intro + hairline 2×2) → hero split →
        sale bento → workshop rows → advantage strip → inset navy CTA. Без фото в about.
      </p>
    </div>
  );
}
