import type { Metadata, Viewport } from "next";
import Footer from "@/components/layout/footer";
import SiteChrome from "@/components/layout/site-chrome";
import Navbar from "@/components/navbar/Navbar";
import Providers from "../providers";
import { getSiteSettings } from "@/lib/site/settings";
import type { AppLocale } from "@/lib/site/types";
import { fetchSessionPrimaryPhone } from "@/lib/user-phone";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { routing } from "@/i18n/routing";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    title: {
      default: t("title"),
      template: `%s | MTruck`,
    },
    description: t("description"),
    icons: {
      icon: [{ url: "/favicon_mtruck.svg", type: "image/svg+xml" }],
      shortcut: "/favicon_mtruck.svg",
      apple: "/favicon_mtruck.svg",
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
  themeColor: "#ffffff",
};

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const [messages, userPhone, site] = await Promise.all([
    getMessages(),
    fetchSessionPrimaryPhone(),
    getSiteSettings(),
  ]);

  if (!site.enabledLocales.includes(locale as AppLocale)) {
    const headerStore = await headers();
    const barePath = headerStore.get("x-mtruck-pathname") || "/";
    const targetLocale = site.defaultLocale;
    const target =
      targetLocale === routing.defaultLocale
        ? barePath
        : barePath === "/"
          ? `/${targetLocale}`
          : `/${targetLocale}${barePath}`;
    redirect(target);
  }

  return (
    <NextIntlClientProvider messages={messages}>
      <Providers userPhone={userPhone}>
        <SiteChrome header={<Navbar />} footer={<Footer />}>
          <div className="page-container flex min-w-0 flex-1 flex-col has-[.full-bleed]:contents has-[.page-content]:contents">
            {children}
          </div>
        </SiteChrome>
      </Providers>
    </NextIntlClientProvider>
  );
}
