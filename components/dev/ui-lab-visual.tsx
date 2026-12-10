import ContactLineField from "@/components/contact/contact-line-field";
import AboutLineField from "@/components/services/about-line-field";
import { Button } from "@/components/ui/button";
import {
  Hairline,
  HairMark,
  LineBoard,
  hairlinePath,
} from "@/components/visual/octilinear-field";
import {
  LineFocus,
  LineFrame,
  LineMark,
  LineRail,
  LineRule,
  LineSurface,
} from "@/components/visual/line-layout";
import { cn } from "@/lib/utils";
import type { OctilinearCorner, Point } from "@/lib/visual/octilinear-path";
import type { ReactNode } from "react";
import {
  LuArrowUpRight,
  LuBanknote,
  LuSettings2,
  LuTruck,
  LuWrench,
} from "react-icons/lu";

const GRAMMAR: Point[] = [
  [40, 188],
  [176, 188],
  [224, 140],
  [352, 140],
  [352, 244],
  [456, 348],
];

function Kit({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{note}</p>
      </div>
      {children}
    </div>
  );
}

const SERVICES_HAIRLINE_GROUPS = [
  {
    label: "Продаж",
    cta: "Дізнатись про продаж",
    items: [
      {
        index: "01",
        icon: LuTruck,
        title: "Імпорт і продаж",
        text: "Тягачі, вантажівки, причепи та інша комерційна техніка — привозимо в Україну і продаємо тут, з наявності або під запит.",
      },
      {
        index: "02",
        icon: LuBanknote,
        title: "Кредит і лізинг",
        text: "Фахівці супроводять покупку в кредит або лізинг — підберемо схему під ваш парк і бюджет.",
      },
    ],
  },
  {
    label: "Підготовка",
    cta: "Дізнатись про підготовку",
    items: [
      {
        index: "03",
        icon: LuWrench,
        title: "Підготовка на СТО",
        text: "Уся техніка — машини, причепи й інше — проходить підготовку на наших станціях перед продажем.",
      },
      {
        index: "04",
        icon: LuSettings2,
        title: "Переобладнання",
        text: "Адаптуємо техніку під конкретний вид бізнесу та вимоги клієнта: кузов, надбудова, комплектація.",
      },
    ],
  },
] as const;

/** Homepage `#services`: Separator + 2-col border-r + divide-y. Same classes as `services-section.tsx`. */
function ServicesHairlineGrid() {
  return (
    <div className="overflow-hidden rounded-sm border border-border bg-background">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        {SERVICES_HAIRLINE_GROUPS.map((group, groupIndex) => (
          <div
            key={group.label}
            className={cn(
              "flex flex-col gap-10 px-8 py-10 lg:gap-12 lg:px-12 lg:py-10",
              groupIndex === 0 &&
                "border-b border-border lg:border-b-0 lg:border-r",
            )}
          >
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">
                {group.label}
              </p>
              <Button type="button" variant="outline" size="sm">
                {group.cta}
                <LuArrowUpRight aria-hidden />
              </Button>
            </div>
            <ul className="flex flex-col divide-y divide-border">
              {group.items.map(({ index, icon: Icon, title, text }) => (
                <li
                  key={index}
                  className="flex flex-col gap-4 py-10 first:pt-0 last:pb-0 lg:py-12 lg:first:pt-0 lg:last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm tabular-nums text-foreground">
                      {index}
                    </span>
                    <Icon
                      className="size-4 text-muted-foreground"
                      aria-hidden
                    />
                  </div>
                  <h3 className="text-xl font-black tracking-tight text-foreground lg:text-2xl">
                    {title}
                  </h3>
                  <p className="max-w-md text-sm leading-relaxed text-muted-foreground lg:text-base">
                    {text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function GrammarBoard({
  corner,
  label,
}: {
  corner: OctilinearCorner;
  label: string;
}) {
  const cap = corner === "round" ? "round" : "square";
  return (
    <LineBoard
      tone="navy"
      viewBox="0 0 520 400"
      className="aspect-[13/10]"
      lines={
        <>
          <Hairline
            d={hairlinePath(GRAMMAR, { corner, radius: 18 })}
            cap={cap}
            opacity={0.55}
          />
          <HairMark x={40} y={188} />
          <HairMark x={456} y={348} />
        </>
      }
    >
      <div className="flex h-full items-end p-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
          {label}
        </p>
      </div>
    </LineBoard>
  );
}

function RoleCard({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-4 rounded-sm border border-border bg-card p-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        {label}
      </p>
      {children}
    </div>
  );
}

function RolesLivingDemo() {
  return (
    <div className="space-y-6">
      <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <RoleCard label="Маркер">
          <LineMark>
            <p className="text-sm font-medium leading-snug">Підбір і перевірка</p>
            <p className="mt-1 text-sm text-muted-foreground">Кут у своїй комірці, текст поруч.</p>
          </LineMark>
        </RoleCard>
        <RoleCard label="Підкреслення">
          <LineRule>
            <p className="text-lg font-black tracking-tight">MAN TGX 18.440</p>
          </LineRule>
        </RoleCard>
        <RoleCard label="Фокус">
          <LineFocus>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Пробіг
            </p>
            <p className="mt-1 font-mono text-xl font-medium tracking-tight">412 000 км</p>
          </LineFocus>
        </RoleCard>
        <RoleCard label="Скоби">
          <LineFrame>
            <p className="text-sm font-medium leading-snug">Техніка під ключ з Європи</p>
          </LineFrame>
        </RoleCard>
        <RoleCard label="Контур">
          <LineFrame connect>
            <p className="text-sm font-medium leading-snug">Один контур угоди — текст усередині.</p>
          </LineFrame>
        </RoleCard>
        <RoleCard label="Рейка секції">
          <LineRail>
            <p className="text-sm font-medium">Продаж</p>
            <p className="text-sm text-muted-foreground">Сервіс</p>
          </LineRail>
        </RoleCard>
      </div>

      <LineSurface tone="navy" className="p-5 md:p-8">
        <LineRail>
          <LineRule>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
              Каталог
            </p>
            <h3 className="mt-2 text-2xl font-black tracking-tight md:text-3xl">
              MAN TGX 18.440
            </h3>
          </LineRule>

          <div className="space-y-3">
            <LineFrame inset="flush">
              <img
                src="/images/hero.webp"
                alt="Тягач на майданчику"
                className="aspect-[16/9] w-full object-cover object-[70%_center]"
              />
            </LineFrame>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
              Майданчик · Київ
            </p>
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-5">
              <LineFocus>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                  Пробіг
                </p>
                <p className="mt-1 font-mono text-xl font-medium tracking-tight">
                  412 000 км
                </p>
              </LineFocus>
              <LineFocus>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                  Рік
                </p>
                <p className="mt-1 font-mono text-xl font-medium tracking-tight">2019</p>
              </LineFocus>
            </div>
            <div data-header-surface="dark">
              <Button>
                Залишити заявку
                <LuArrowUpRight />
              </Button>
            </div>
          </div>
        </LineRail>
      </LineSurface>

      <div className="grid gap-4 md:grid-cols-2">
        <LineSurface className="p-5 md:p-8">
          <div className="space-y-8">
            <LineMark>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                01
              </p>
              <p className="mt-1 text-base font-medium">Підбір і перевірка в Європі</p>
            </LineMark>
            <LineMark>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                02
              </p>
              <p className="mt-1 text-base font-medium">Доставка й підготовка на майданчику</p>
            </LineMark>
            <LineMark>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                03
              </p>
              <p className="mt-1 text-base font-medium">Видача під ключ, без шуму</p>
            </LineMark>
          </div>
        </LineSurface>

        <LineSurface className="p-2 md:p-3">
          <LineFrame connect>
            <blockquote>
              <p className="text-xl font-medium leading-snug tracking-tight md:text-2xl">
                Імпорт, підготовка й видача на майданчику — один контур угоди.
              </p>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                M-Truck · Київ
              </p>
            </blockquote>
          </LineFrame>
        </LineSurface>
      </div>
    </div>
  );
}

function AtmosphereYardDemo() {
  return (
    <div className="relative h-[28rem] overflow-hidden rounded-sm bg-[#061020] md:h-[36rem]">
      <ContactLineField />
    </div>
  );
}

function AtmosphereAboutDemo() {
  return (
    <div className="relative h-[22rem] overflow-hidden rounded-sm bg-[#061020] md:h-[28rem]">
      <AboutLineField />
      <div className="relative z-10 flex h-full items-end p-6">
        <LineFocus span className="text-white">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/50">
            Хто ми
          </p>
        </LineFocus>
      </div>
    </div>
  );
}

export default function UiLabVisual() {
  return (
    <div className="space-y-12">
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Тонкі ламані: лише прямий кут і 45°. На зламі — вістря або скруглення;
        на прямому куті ще фаска. У потоці лінія — маркер, риска, контур,
        рамка, рейка секції, фокус: кути в своїх комірках, текст і фото ніколи на риску.
        Атмосфера /contact — майданчик; /services #about — пластина з 45° штрихом. Без перспективи.
      </p>

      <Kit
        title="Атмосфера · майданчик"
        note="Фон /contact: скоби-пара, рейка з фаскою, майданчик із вирізом 45°. CSS-px, без перспективи й без кривих."
      >
        <AtmosphereYardDemo />
      </Kit>

      <Kit
        title="Атмосфера · Про нас"
        note="Фон /services #about: скоби, рейка, балка з фаскою, 45° штрих. Не клон майданчика. LineFocus span — суцільна риска."
      >
        <AtmosphereAboutDemo />
      </Kit>

      <Kit
        title="Ролі ліній"
        note="Не overlay. Кути — фіксований SVG (45° і фаска не ротягуються). Прямі — CSS. Контент у окремій комірці."
      >
        <RolesLivingDemo />
      </Kit>

      <Kit
        title="Сітка послуг"
        note="Головна #services: 1px border-border. Вертикаль між колонками (lg:border-r), горизонталь між пунктами (divide-y). Без тіней і карток."
      >
        <ServicesHairlineGrid />
      </Kit>

      <Kit
        title="Граматика кута"
        note="Одна ламана, три кути. Гострий / скруглення / фаска 45°."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <GrammarBoard corner="sharp" label="гострий" />
          <GrammarBoard corner="round" label="скруглення" />
          <GrammarBoard corner="chamfer" label="фаска" />
        </div>
      </Kit>

      <Kit
        title="Підкреслення"
        note="Сходинкова риска під заголовком: горизонталь → 45° → горизонталь."
      >
        <LineBoard
          tone="paper"
          viewBox="0 0 720 280"
          className="h-64"
          lines={
            <>
              <Hairline
                d={hairlinePath(
                  [
                    [48, 196],
                    [248, 196],
                    [288, 236],
                    [520, 236],
                  ],
                  { corner: "round", radius: 12 }
                )}
                cap="round"
                opacity={0.5}
              />
              <Hairline
                d={hairlinePath([
                  [48, 196],
                  [48, 168],
                ])}
                opacity={0.35}
              />
            </>
          }
        >
          <div className="flex h-full flex-col justify-end px-8 pb-16 md:px-12 md:pb-20">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Каталог
            </p>
            <h3 className="max-w-md text-3xl font-black tracking-tight md:text-4xl">
              MAN TGX 18.440
            </h3>
          </div>
        </LineBoard>
      </Kit>

      <Kit
        title="Виноска"
        note="Лідер від мітки до цифри: прямий хід і 45°. Фаска на зламі."
      >
        <LineBoard
          tone="navy"
          viewBox="0 0 720 280"
          className="h-64"
          lines={
            <>
              <Hairline
                d={hairlinePath(
                  [
                    [56, 168],
                    [168, 168],
                    [216, 120],
                    [400, 120],
                  ],
                  { corner: "chamfer", radius: 14 }
                )}
                opacity={0.5}
              />
              <HairMark x={56} y={168} />
              <HairMark x={400} y={120} size={4} opacity={0.4} />
            </>
          }
        >
          <div className="flex h-full items-center justify-end px-10 md:px-14">
            <div className="text-right">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                Пробіг
              </p>
              <p className="mt-2 font-mono text-3xl font-medium tracking-tight md:text-4xl">
                412 000 км
              </p>
            </div>
          </div>
        </LineBoard>
      </Kit>

      <Kit
        title="Скоби"
        note="Чотири кутові L. Діагональ: гострий (ліворуч зверху / праворуч знизу) і фаска (праворуч зверху / ліворуч знизу)."
      >
        <LineBoard
          tone="navy"
          viewBox="0 0 720 400"
          className="aspect-[9/5]"
          lines={
            <>
              <Hairline
                d={hairlinePath([
                  [36, 108],
                  [36, 36],
                  [132, 36],
                ])}
                opacity={0.5}
              />
              <Hairline
                d={hairlinePath(
                  [
                    [588, 36],
                    [684, 36],
                    [684, 108],
                  ],
                  { corner: "chamfer", radius: 16 }
                )}
                opacity={0.5}
              />
              <Hairline
                d={hairlinePath(
                  [
                    [36, 292],
                    [36, 364],
                    [132, 364],
                  ],
                  { corner: "chamfer", radius: 16 }
                )}
                opacity={0.5}
              />
              <Hairline
                d={hairlinePath([
                  [588, 364],
                  [684, 364],
                  [684, 292],
                ])}
                opacity={0.5}
              />
            </>
          }
        >
          <div className="flex h-full items-center justify-center p-12 md:p-16">
            <div className="max-w-md text-center">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                Майданчик
              </p>
              <p className="text-2xl font-black tracking-tight md:text-3xl">
                Техніка під ключ з Європи
              </p>
            </div>
          </div>
        </LineBoard>
      </Kit>

      <Kit
        title="Обвід із вирізом"
        note="Закритий контур, один кут зрізаний на 45°. Фаска на прямих зламах."
      >
        <LineBoard
          tone="paper"
          viewBox="0 0 720 400"
          className="aspect-[9/5]"
          lines={
            <Hairline
              d={hairlinePath(
                [
                  [48, 40],
                  [560, 40],
                  [672, 152],
                  [672, 360],
                  [48, 360],
                ],
                { corner: "chamfer", radius: 18, closed: true }
              )}
              opacity={0.4}
            />
          }
        >
          <div className="flex h-full items-center px-12 py-14 md:px-16">
            <blockquote className="max-w-lg">
              <p className="text-xl font-medium leading-snug tracking-tight md:text-2xl">
                Імпорт, підготовка й видача на майданчику — один контур угоди.
              </p>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                M-Truck · Київ
              </p>
            </blockquote>
          </div>
        </LineBoard>
      </Kit>

      <Kit
        title="Обхват CTA"
        note="Розімкнений контур: три сторони + 45° виріз. Кнопка не в коробці."
      >
        <LineBoard
          tone="navy"
          viewBox="0 0 720 280"
          className="h-64"
          lines={
            <Hairline
              d={hairlinePath(
                [
                  [48, 48],
                  [48, 220],
                  [420, 220],
                  [468, 172],
                  [468, 48],
                  [280, 48],
                ],
                { corner: "round", radius: 14 }
              )}
              cap="round"
              opacity={0.48}
            />
          }
        >
          <div
            data-header-surface="dark"
            className="flex h-full items-center px-12 md:px-16"
          >
            <Button size="lg">Залишити заявку</Button>
          </div>
        </LineBoard>
      </Kit>

      <Kit
        title="Ізоляція числа"
        note="L-рейка виокремлює акцент. Фаска внизу, короткий вус зверху."
      >
        <LineBoard
          tone="navy"
          viewBox="0 0 720 400"
          className="aspect-[9/5]"
          lines={
            <>
              <Hairline
                d={hairlinePath(
                  [
                    [56, 72],
                    [56, 328],
                    [240, 328],
                  ],
                  { corner: "chamfer", radius: 22 }
                )}
                opacity={0.5}
              />
              <Hairline
                d={hairlinePath([
                  [56, 72],
                  [112, 72],
                ])}
                opacity={0.35}
              />
            </>
          }
        >
          <div className="relative h-full">
            <div className="absolute bottom-[22%] left-[12%]">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                Років на ринку
              </p>
              <p className="mt-2 font-mono text-6xl font-medium tracking-tight md:text-7xl">
                12
              </p>
            </div>
          </div>
        </LineBoard>
      </Kit>

      <Kit
        title="Поле · рейка"
        note="Фон секції: ліва рейка зі сходинкою, коротка скоба справа. Багато повітря."
      >
        <LineBoard
          tone="navy"
          viewBox="0 0 720 400"
          className="aspect-[9/5]"
          lines={
            <>
              <Hairline
                d={hairlinePath(
                  [
                    [48, 40],
                    [48, 300],
                    [96, 348],
                    [260, 348],
                  ],
                  { corner: "round", radius: 16 }
                )}
                cap="round"
                opacity={0.42}
              />
              <Hairline
                d={hairlinePath([
                  [48, 108],
                  [62, 122],
                ])}
                opacity={0.32}
              />
              <Hairline
                d={hairlinePath([
                  [48, 156],
                  [62, 170],
                ])}
                opacity={0.32}
              />
              <Hairline
                d={hairlinePath([
                  [48, 204],
                  [62, 218],
                ])}
                opacity={0.32}
              />
              <Hairline
                d={hairlinePath([
                  [612, 40],
                  [684, 40],
                  [684, 112],
                ])}
                opacity={0.4}
              />
              <HairMark x={48} y={40} size={4} />
              <HairMark x={260} y={348} size={4} />
            </>
          }
        >
          <div className="flex h-full flex-col justify-center px-16 md:px-24">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
              Контакти
            </p>
            <h3 className="max-w-sm text-3xl font-black tracking-tight md:text-4xl">
              Приїжджайте на майданчик
            </h3>
          </div>
        </LineBoard>
      </Kit>

      <Kit
        title="Поле · плато"
        note="Горизонт зі сходинкою 45° вгору й униз. Світла поверхня."
      >
        <LineBoard
          tone="paper"
          viewBox="0 0 720 400"
          className="aspect-[9/5]"
          lines={
            <>
              <Hairline
                d={hairlinePath(
                  [
                    [40, 248],
                    [220, 248],
                    [268, 200],
                    [480, 200],
                    [528, 248],
                    [680, 248],
                  ],
                  { corner: "round", radius: 14 }
                )}
                cap="round"
                opacity={0.42}
              />
              <Hairline
                d={hairlinePath([
                  [612, 40],
                  [680, 40],
                  [680, 108],
                ])}
                opacity={0.35}
              />
            </>
          }
        >
          <div className="flex h-full items-start px-12 pt-12 md:px-16 md:pt-14">
            <div>
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                Послуги
              </p>
              <h3 className="text-2xl font-black tracking-tight md:text-3xl">
                Під ключ, без шуму
              </h3>
            </div>
          </div>
        </LineBoard>
      </Kit>
    </div>
  );
}
