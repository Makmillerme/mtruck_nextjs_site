export const LAB_CATEGORIES = [
  { id: "all", label: "Усі" },
  { id: "layout", label: "Розмітка" },
  { id: "brand", label: "Бренд" },
  { id: "visual", label: "Візуал та ефекти" },
  { id: "icons", label: "Іконки" },
  { id: "buttons", label: "Кнопки" },
  { id: "fields", label: "Поля" },
  { id: "marks", label: "Мітки" },
  { id: "overlays", label: "Оверлеї" },
  { id: "feedback", label: "Стани" },
  { id: "cards", label: "Картки" },
  { id: "games", label: "Міні гра" },
] as const;

export type LabCategory = Exclude<(typeof LAB_CATEGORIES)[number]["id"], "all">;
export type LabCategoryFilter = (typeof LAB_CATEGORIES)[number]["id"];

export type LabSectionMeta = {
  id: string;
  category: LabCategory;
  title: string;
  hint?: string;
  keywords: string;
  chrome?: "section" | "own";
};

export const LAB_SECTION_META: LabSectionMeta[] = [
  {
    id: "layout",
    category: "layout",
    title: "Правила розмітки",
    hint: "Manrope, canvas vs white surface, gutters, shell widths, section-spacing, full-bleed.",
    keywords:
      "layout розмітка canvas surface background card gutter shell page-shell home catalog product reading admin відступ padding page-container page-content section-spacing typography шрифт font manrope кирилиця full-bleed",
  },
  {
    id: "catalog-filter",
    category: "layout",
    title: "Фільтр каталогу",
    hint: "Draft + кнопка Фільтрувати. Папка ≠ поле, range+slider, .app-scroll.",
    keywords:
      "filter каталог фільтр accordion папка folder facet isFacet cascade дерево slider scrollbar",
  },
  {
    id: "catalog-pagination",
    category: "layout",
    title: "Пагінація каталогу",
    hint: "Стрілки + сторінка/усього + outline DropdownMenu 10/25/40.",
    keywords:
      "pagination пагінація page pagesize 9 10 18 20 30 36 каталог products dropdown",
  },
  {
    id: "auth",
    category: "brand",
    title: "Вхід / реєстрація",
    hint: "Full-bleed hero + scrim, elevated Card (бренд у Navbar). Google лише з NEXT_PUBLIC_GOOGLE_AUTH.",
    keywords:
      "auth sign-in sign-up login реєстрація вхід google oauth better-auth brand hero atmosphere картка",
  },
  {
    id: "logo",
    category: "brand",
    title: "Лого",
    hint: "Ті самі три поверхні, що були в public/logo-preview.html",
    keywords:
      "logo лого wordmark марка favicon сталь white pastel navy",
  },
  {
    id: "header",
    category: "brand",
    title: "Header",
    hint: "Скло на .site-header-glass, хамелеон на .site-header. Light на white/pastel, dark на photo/navy. Без нижньої риски.",
    keywords:
      "header хедер navbar скло glass blur backdrop хамелеон sticky",
  },
  {
    id: "services-page",
    category: "brand",
    title: "Сторінка Про нас",
    hint: "/services: navy «Про нас» (intro + hairline 2×2) → hero split → sale bento → workshop rows → advantage strip → inset navy CTA.",
    keywords:
      "services послуги про нас about tiles navy sale workshop finance refit bento hero split composition editorial",
  },
  {
    id: "contact-page",
    category: "brand",
    title: "Сторінка Контакти",
    hint: "/contact: octilinear yard on navy + inquiry card, visit strip. Not a Services clone.",
    keywords:
      "contact contacts контакти line field atmosphere form telegram phone visit hours directions",
  },
  {
    id: "line-ornament",
    category: "visual",
    title: "Лінії",
    hint: "In-flow line roles + homepage #services grid + octilinear 0/45/90 + /contact yard + /services about plate.",
    keywords:
      "visual ефекти lines лінії octilinear hairline fillet chamfer фаска скоба underline frame field фон орнамент 45 services послуги divide separator сітка маркер підкреслення контур рамка рейка фокус layout потік",
  },
  {
    id: "homepage-close",
    category: "brand",
    title: "Кейси / CTA / футер",
    hint: "Триптих-маніфест продажів, CustomOrder CTA по центру, компактна форма 01+03, фрагмент футера на navy.",
    keywords:
      "sales cases кейси продажі триптих маніфест custom-order заявка cta callback footer футер телеграм",
    chrome: "own",
  },
  {
    id: "finder",
    category: "brand",
    title: "Підбір каталогу",
    hint: "Живий CategoryFinder: біла плитка без заголовка. Марка, рік від/до, пробіг від/до, CTA. Наявність — лише в каталозі.",
    keywords:
      "finder catalog каталог фільтр марка рік пробіг плитка category",
  },
  {
    id: "icons",
    category: "icons",
    title: "Іконки",
    hint: "Усі значки з продакшен-коду: lucide, react-icons, Radix. White / pastel / navy. У клітинці — stroke, primary, muted, disk і square. TruckIcon = аліас Truck.",
    keywords:
      "icons іконки lucide react-icons radix truck heart phone chevron search",
  },
  {
    id: "buttons",
    category: "buttons",
    title: "Button",
    hint: "01+03: default = navy fill на white/pastel, біла пластина на hero/navy. Inverse — друга дія на темному. CustomOrder: default по центру, не ghost.",
    keywords:
      "button кнопка cta default outline inverse ghost destructive link primary navy",
  },
  {
    id: "fields",
    category: "fields",
    title: "Поля",
    hint: "Input, Select, Textarea — h-11 / rounded-sm. Є disabled.",
    keywords:
      "input select textarea checkbox label поле форма телефон марка disabled",
  },
  {
    id: "tabs",
    category: "fields",
    title: "Tabs",
    hint: "Адмінка — рамка primary. Клієнтський сегмент — тиха рамка, тригери на ширину. Контент — підкреслення.",
    keywords:
      "tabs таби сегмент cms folders fields папки поля кредит лізинг опис підкреслення",
  },
  {
    id: "table",
    category: "fields",
    title: "Table",
    hint: "Лічильник над таблицею, шапка secondary, uppercase tracking — єдиний патерн для адмінки.",
    keywords:
      "table таблиця sales orders products адмінка",
  },
  {
    id: "admin-table-pagination",
    category: "fields",
    title: "Admin table pagination",
    hint: "Стрілки + сторінка/усього + DropdownMenu 25/50/75. Під таблицею; default 25.",
    keywords:
      "pagination пагінація admin table page pagesize 25 50 75 products users sales archive",
  },
  {
    id: "marks",
    category: "marks",
    title: "Мітки і знаки",
    hint: "Теги, чіпи, обране, breadcrumb, рисочки й стрілки — те, що стоїть на сайті після 01+03.",
    keywords:
      "badge tag тег чіп chip heart сердечко обране favorite breadcrumb крихти стрілка chevron separator рисочка tick крок hero cue статус",
  },
  {
    id: "overlays",
    category: "overlays",
    title: "Dropdown / Popover / Tooltip / Sheet / AlertDialog",
    hint: "Dialog/AlertDialog footer: h-11, justify-end. Mobile: Dialog inset, Sheet peek (не full-bleed). ConfirmDelete z-[110].",
    keywords:
      "dropdown popover tooltip sheet alert dialog confirm delete menu overlay меню фільтри панель scrollbar скролбар combobox sheet field searchable footer modal mobile inset",

  },
  {
    id: "cascade",
    category: "overlays",
    title: "Cascade select",
    hint: "Клік відкриває список; наведення — колонка справа; у кнопці — повний шлях.",
    keywords:
      "cascade cascader folder папка submenu підменю path шлях taxonomy каскад",
  },
  {
    id: "feedback",
    category: "feedback",
    title: "Accordion",
    keywords: "accordion faq акордеон питання",
  },
  {
    id: "states",
    category: "feedback",
    title: "Avatar / Empty / Skeleton",
    keywords:
      "avatar empty skeleton loading порожній завантаження пусто",
  },
  {
    id: "toast",
    category: "feedback",
    title: "Toast",
    hint: "Єдиний шаблон ToastContent + notify.success / error / fromAction. Без Sonner.",
    keywords:
      "toast toaster notify sonner notification тост повідомлення success error",
  },
  {
    id: "card",
    category: "cards",
    title: "Card (оболонка)",
    hint: "Сирий shadcn Card. Картка товару — нижче, окремим блоком.",
    keywords: "card картка оболонка shadcn",
  },
  {
    id: "product-card",
    category: "cards",
    title: "Картка товару",
    hint: "Живий ProductCard: сітка + list. Стек цін (основна + додаткові валюти вправо), PhotoCarousel, Детальніше w-full.",
    keywords:
      "product card картка товару каталог man currency валюта usd uah price ціна overlay статус heart сердечко тінь zoom hover shadow carousel карусель details детальніше",
    chrome: "own",
  },
  {
    id: "pdp",
    category: "cards",
    title: "Сторінка товару (PDP)",
    hint: "Галерея + lightbox; buy-box: на телефоні сума зліва і ПДВ справа, фінансування одним рядом; від sm дві колонки. Калькулятор — одна картка, зліва повзунки, справа розрахунок. Кнопка скролить до калькулятора; sticky CTA; related.",
    keywords:
      "pdp product page сторінка товару gallery lightbox sticky cta key facts leasing financing фінансування калькулятор кредит лізинг calculator vat пдв trust trade-in specs tabs опис характеристики комплектація equipment list checklist related buy-box наявність статус бейдж reserved sold transit on order під замовлення заброньовано продано в дорозі умови сервіс як купити дилер майданчик контакт telegram",
  },
  {
    id: "order-added-sheet",
    category: "overlays",
    title: "Order confirm Sheet",
    hint: "Confirm до POST: AccountOrderLine (phone — вертикальний стек; md+ — рядок) + Скасувати|Створити. Ordered: Усі|Оформити.",
    keywords:
      "order confirm sheet замовлення кошик cart створити скасувати оформити pdp account order line",
  },
  {
    id: "account-orders",
    category: "cards",
    title: "Кабінет / Замовлення",
    hint: "Cart-like: OrderLine (click-to-select card, thumb, status, actions) + sticky Summary + CTA Перейти до оформлення.",
    keywords:
      "account orders замовлення кабінет cart корзина select card summary checkout оформлення order line",
  },
  {
    id: "carousel",
    category: "overlays",
    title: "PhotoCarousel",
    hint: "Embla page/card + PDP ProductGallery lightbox. Page thumbs: 1-row horizontal strip + auto-scroll to active. Admin: ProductImageGalleryField DnD.",
    keywords:
      "carousel карусель embla photo gallery галерея thumbs dots lightbox zoom свайп reorder dnd admin +",
  },
  {
    id: "snake",
    category: "games",
    title: "Snake",
    hint: "Контейнеровоз збирає причепи: navy/white, газ, highscore.",
    keywords:
      "snake змія гра game mini тягач причіп convoy canvas wasd highscore fun",
  },
  {
    id: "truck-parking",
    category: "games",
    title: "Паркування",
    hint: "Село → місто → парк → термінал → склад: велика карта, камера, стрілка шляху.",
    keywords:
      "truck parking паркування фура тягач причіп склад рампа біом село місто парк шлагбаум game міні гра canvas",
  },
];

export function matchesLabSection(
  section: LabSectionMeta,
  query: string,
  category: LabCategoryFilter
) {
  if (category !== "all" && section.category !== category) return false;
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = `${section.title} ${section.hint ?? ""} ${section.keywords}`.
    toLowerCase();
  return q.split(/\s+/).every((token) => hay.includes(token));
}
