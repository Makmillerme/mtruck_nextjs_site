"use client";

import ContactStage from "@/components/contact/contact-stage";
import ContactVisit from "@/components/contact/contact-visit";

/** Canon: overlay form on navy line field + visit strip. */
export default function UiLabContactPage() {
  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-sm border border-border">
        <div className="max-h-[720px] overflow-auto">
          <ContactStage
            eyebrow="Контакти"
            title="Допоможемо з підбором"
            lede="Імпорт комерційної техніки з Європи та підготовка на СТО. Відповідаємо в робочий час."
            phoneCta="Зателефонувати"
            phoneHref="tel:+380441234567"
            phoneValue="+380 44 123 45 67"
            formTitle="Замовити дзвінок"
            formLede="Картка форми на navy з лініями."
            formLedeKnownPhone="Передзвонимо на номер з кабінету."
          />
        </div>
        <ContactVisit
          eyebrow="Офіс"
          title="Графік роботи"
          lede="Працюємо в будні, з понеділка по пʼятницю. Субота і неділя — вихідні. Огляд техніки — лише за домовленістю з менеджером."
          address={{
            label: "Адреса",
            value: "Луцьк",
          }}
          hours={{
            label: "Графік",
            value: "Пн–Пт: 09:00–18:00\nСб–Нд: вихідні",
          }}
          email={{
            label: "Email",
            value: "info@m-truck.ua",
            href: "mailto:info@m-truck.ua",
          }}

        />
      </div>
      <p className="text-sm text-muted-foreground">
        Композиція: ContactLineField (сигнальні дуги, не hatch з about) + LineFrame → форма → visit.
        Phone з layout context (без повторного session/DB). First-fold -mt-14.
      </p>
    </div>
  );
}
