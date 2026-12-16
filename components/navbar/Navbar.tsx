import ShopNavbar from "./ShopNavbar";
import { ensureUserCode } from "@/lib/codes";
import { getBuyerCurrencyCookie } from "@/lib/finance/buyer-currency";
import {
  getFinanceSettings,
} from "@/lib/finance/settings";
import { listBuyerVisibleCurrencies } from "@/lib/finance/currencies";
import { anyRootAllowsBuyerSwitch } from "@/lib/finance/root-pricing";
import { getSiteSettings } from "@/lib/site/settings";
import type { AppLocale } from "@/lib/site/types";
import { loadNavbarStaffNotifications } from "@/utils/actions";
import { getSession, getUserRole, isStaffRole } from "@/utils/session";
import type { SessionUser } from "@/utils/session";

async function Navbar() {
  const session = await getSession();
  const role = session?.user?.id ? await getUserRole(session.user.id) : null;
  const userCode = session?.user?.id
    ? await ensureUserCode(session.user.id)
    : null;
  const user = session?.user
    ? ({
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        role,
        userCode,
      } satisfies SessionUser)
    : null;
  const isAdmin = isStaffRole(role);

  let unreadInquiryCount = 0;
  let notificationItems: {
    id: string;
    kind: "inquiry" | "vehicle-request";
    phone: string;
    productName: string | null;
    productCode: string | null;
    createdAt: string;
  }[] = [];

  if (isAdmin) {
    try {
      const { count, items } = await loadNavbarStaffNotifications();
      unreadInquiryCount = count;
      notificationItems = items.map((item) => ({
        id: item.id,
        kind: item.kind,
        phone: item.phone,
        productName: item.productName,
        productCode: item.productCode,
        createdAt: item.createdAt.toISOString(),
      }));
    } catch {
      unreadInquiryCount = 0;
      notificationItems = [];
    }
  }

  let currencySwitcher: {
    options: { code: string; label: string }[];
    value: string;
  } | null = null;
  try {
    const [settings, buyerCurrencies, cookieCurrency, allowSwitch] =
      await Promise.all([
        getFinanceSettings(),
        listBuyerVisibleCurrencies(),
        getBuyerCurrencyCookie(),
        anyRootAllowsBuyerSwitch(),
      ]);
    if (settings && allowSwitch && buyerCurrencies.length > 1) {
      const value =
        cookieCurrency &&
        buyerCurrencies.some((c) => c.code === cookieCurrency)
          ? cookieCurrency
          : settings.baseCurrencyCode;
      currencySwitcher = {
        value,
        options: buyerCurrencies.map((c) => ({
          code: c.code,
          label: c.code,
        })),
      };
    }
  } catch {
    currencySwitcher = null;
  }

  let phoneHref = "tel:+380441234567";
  let enabledLocales: AppLocale[] = ["uk", "en", "de"];
  try {
    const site = await getSiteSettings();
    phoneHref = site.phoneHref;
    enabledLocales = site.enabledLocales;
  } catch {
    // keep defaults
  }

  return (
    <ShopNavbar
      user={user}
      isAdmin={isAdmin}
      unreadInquiryCount={unreadInquiryCount}
      notificationItems={notificationItems}
      currencySwitcher={currencySwitcher}
      phoneHref={phoneHref}
      enabledLocales={enabledLocales}
    />
  );
}

export default Navbar;
