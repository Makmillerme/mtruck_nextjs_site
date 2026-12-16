"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import type { AppLocale } from "@/lib/site/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCallback, useTransition } from "react";
import { LuCheck, LuChevronDown, LuLoader } from "react-icons/lu";

const localeCodes: Record<AppLocale, string> = {
  uk: "UA",
  en: "EN",
  de: "DE",
};

export default function LocaleSwitcher({
  className,
  locales = routing.locales,
}: {
  className?: string;
  locales?: readonly AppLocale[];
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("LocaleSwitcher");
  const [isPending, startTransition] = useTransition();

  const availableLocales =
    locales.length > 0 ? locales : (routing.locales as readonly AppLocale[]);

  const currentQuery = useCallback(() => {
    if (typeof window === "undefined") return {};
    return Object.fromEntries(new URLSearchParams(window.location.search));
  }, []);

  function prefetchOtherLocales() {
    const query = currentQuery();
    for (const item of availableLocales) {
      if (item === locale) continue;
      router.prefetch({ pathname, query }, { locale: item });
    }
  }

  function switchLocale(next: AppLocale) {
    if (next === locale) return;
    const query = currentQuery();
    startTransition(() => {
      router.replace({ pathname, query }, { locale: next, scroll: false });
    });
  }

  if (availableLocales.length <= 1) {
    return null;
  }

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (open) prefetchOtherLocales();
      }}
    >
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          disabled={isPending}
          className={cn(
            "h-9 min-w-0 shrink-0 gap-0.5 px-1.5 text-sm font-medium hover:bg-foreground/10 hover:text-inherit lg:min-w-[3.25rem] lg:gap-1 lg:px-2",
            className
          )}
          aria-label={t("label")}
          aria-busy={isPending || undefined}
        >
          {isPending ? (
            <LuLoader className="size-4 animate-spin" aria-hidden />
          ) : (
            localeCodes[locale as AppLocale] ?? locale.toUpperCase()
          )}
          <LuChevronDown className="hidden size-4 lg:block" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-28 border-[#E2E8F0] bg-white text-[#0F172A]"
      >
        {availableLocales.map((item) => {
          const active = locale === item;
          return (
            <DropdownMenuItem
              key={item}
              disabled={isPending}
              className="flex cursor-pointer items-center justify-between gap-3 text-[#0F172A] focus:bg-[#F1F5F9] focus:text-[#0F172A]"
              onSelect={() => switchLocale(item)}
            >
              {localeCodes[item]}
              {active ? <LuCheck className="size-4 text-primary" /> : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
