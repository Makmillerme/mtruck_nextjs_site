"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { updateSiteSettingsAction } from "@/lib/site/actions";
import type { AppLocale, SiteSettingsDto } from "@/lib/site/types";
import { notify } from "@/lib/ui/notify";

type SiteDraft = {
  regionCode: string;
  enabledLocales: AppLocale[];
  defaultLocale: AppLocale;
  phoneDisplay: string;
  email: string;
  address: string;
  hours: string;
  telegramUrl: string;
  companyName: string;
  companyLegalName: string;
  companyTaxId: string;
};

const LOCALE_LABELS: Record<AppLocale, string> = {
  uk: "UA",
  en: "EN",
  de: "DE",
};

function toDraft(settings: SiteSettingsDto): SiteDraft {
  return {
    regionCode: settings.regionCode,
    enabledLocales: [...settings.enabledLocales],
    defaultLocale: settings.defaultLocale,
    phoneDisplay: settings.phoneDisplay,
    email: settings.email,
    address: settings.address,
    hours: settings.hours,
    telegramUrl: settings.telegramUrl,
    companyName: settings.companyName,
    companyLegalName: settings.companyLegalName ?? "",
    companyTaxId: settings.companyTaxId ?? "",
  };
}

function serializeDraft(draft: SiteDraft): string {
  return JSON.stringify({
    ...draft,
    enabledLocales: [...draft.enabledLocales].sort(),
  });
}

function draftLooksComplete(draft: SiteDraft): boolean {
  if (draft.enabledLocales.length === 0) return false;
  if (!draft.enabledLocales.includes(draft.defaultLocale)) return false;
  if (draft.regionCode.trim().length < 2) return false;
  if (draft.phoneDisplay.trim().length < 5) return false;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) return false;
  if (!draft.address.trim() || !draft.hours.trim()) return false;
  if (!draft.companyName.trim()) return false;
  try {
    const url = new URL(draft.telegramUrl.trim());
    if (url.protocol !== "https:") return false;
  } catch {
    return false;
  }
  return true;
}

function toFormData(draft: SiteDraft): FormData {
  const formData = new FormData();
  formData.set("regionCode", draft.regionCode);
  formData.set("defaultLocale", draft.defaultLocale);
  formData.set("phoneDisplay", draft.phoneDisplay);
  formData.set("email", draft.email);
  formData.set("address", draft.address);
  formData.set("hours", draft.hours);
  formData.set("telegramUrl", draft.telegramUrl);
  formData.set("companyName", draft.companyName);
  formData.set("companyLegalName", draft.companyLegalName);
  formData.set("companyTaxId", draft.companyTaxId);
  for (const locale of draft.enabledLocales) {
    formData.append("enabledLocales", locale);
  }
  return formData;
}

function localesChanged(a: SiteDraft, b: SiteDraft): boolean {
  if (a.defaultLocale !== b.defaultLocale) return true;
  return (
    [...a.enabledLocales].sort().join() !== [...b.enabledLocales].sort().join()
  );
}

export default function SiteSettingsForm({
  settings,
}: {
  settings: SiteSettingsDto;
}) {
  const t = useTranslations("SiteSettingsAdmin");
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [draft, setDraft] = useState<SiteDraft>(() => toDraft(settings));
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const lastSaved = useRef(serializeDraft(toDraft(settings)));
  const lastSavedDraft = useRef(toDraft(settings));
  const saveChain = useRef(Promise.resolve());
  const settingsKey = useRef(serializeDraft(toDraft(settings)));

  useEffect(() => {
    const incoming = serializeDraft(toDraft(settings));
    if (incoming === settingsKey.current) return;
    if (serializeDraft(draftRef.current) !== lastSaved.current) return;
    const next = toDraft(settings);
    setDraft(next);
    lastSaved.current = serializeDraft(next);
    lastSavedDraft.current = next;
    settingsKey.current = incoming;
  }, [settings]);

  function persist(next: SiteDraft, opts?: { refresh?: boolean }) {
    const snapshot = serializeDraft(next);
    if (snapshot === lastSaved.current) return;
    if (!draftLooksComplete(next)) return;

    const shouldRefresh =
      opts?.refresh === true || localesChanged(next, lastSavedDraft.current);
    const formData = toFormData(next);

    saveChain.current = saveChain.current
      .catch(() => undefined)
      .then(async () => {
        if (serializeDraft(draftRef.current) !== snapshot) return;
        try {
          const result = await updateSiteSettingsAction(null, formData);
          if (serializeDraft(draftRef.current) !== snapshot) return;
          if (result.ok) {
            lastSaved.current = snapshot;
            lastSavedDraft.current = next;
            settingsKey.current = snapshot;
            notify.success(t("toastSaved"));
            if (shouldRefresh) {
              router.refresh();
            }
            return;
          }
          notify.error(result.message || t("errorSAVE_FAILED"));
        } catch {
          if (serializeDraft(draftRef.current) === snapshot) {
            notify.error(t("errorSAVE_FAILED"));
          }
        }
      });

    startTransition(async () => {
      await saveChain.current;
    });
  }

  function patchText<K extends keyof SiteDraft>(key: K, value: SiteDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function flushText() {
    persist(draftRef.current, { refresh: false });
  }

  function toggleLocale(locale: AppLocale, checked: boolean) {
    setDraft((prev) => {
      const enabledLocales = checked
        ? [...new Set([...prev.enabledLocales, locale])]
        : prev.enabledLocales.filter((item) => item !== locale);
      if (enabledLocales.length === 0) return prev;
      const defaultLocale = enabledLocales.includes(prev.defaultLocale)
        ? prev.defaultLocale
        : enabledLocales[0];
      const next = { ...prev, enabledLocales, defaultLocale };
      queueMicrotask(() => persist(next, { refresh: true }));
      return next;
    });
  }

  function setDefaultLocale(value: AppLocale) {
    setDraft((prev) => {
      const next = { ...prev, defaultLocale: value };
      queueMicrotask(() => persist(next, { refresh: true }));
      return next;
    });
  }

  return (
    <div className="grid w-full min-w-0 gap-6">
      <Card className="min-w-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t("sectionRegion")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="regionCode">{t("regionCode")}</Label>
            <Input
              id="regionCode"
              value={draft.regionCode}
              maxLength={8}
              onChange={(event) => patchText("regionCode", event.target.value)}
              onBlur={flushText}
            />
            <p className="text-xs text-muted-foreground">{t("regionCodeHint")}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="min-w-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t("sectionLanguages")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-3">
            <Label>{t("enabledLocales")}</Label>
            <div className="flex flex-wrap gap-4">
              {routing.locales.map((locale) => {
                const checked = draft.enabledLocales.includes(locale);
                return (
                  <label
                    key={locale}
                    className="inline-flex items-center gap-2 text-sm"
                  >
                    <Checkbox
                      checked={checked}
                      disabled={checked && draft.enabledLocales.length === 1}
                      onCheckedChange={(value) =>
                        toggleLocale(locale, value === true)
                      }
                    />
                    {LOCALE_LABELS[locale]}
                  </label>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">{t("enabledLocalesHint")}</p>
          </div>
          <div className="grid max-w-xs gap-2">
            <Label htmlFor="defaultLocale">{t("defaultLocale")}</Label>
            <Select
              value={draft.defaultLocale}
              onValueChange={(value) => setDefaultLocale(value as AppLocale)}
            >
              <SelectTrigger id="defaultLocale">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {draft.enabledLocales.map((locale) => (
                  <SelectItem key={locale} value={locale}>
                    {LOCALE_LABELS[locale]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="min-w-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t("sectionContacts")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="phoneDisplay">{t("phoneDisplay")}</Label>
            <Input
              id="phoneDisplay"
              value={draft.phoneDisplay}
              onChange={(event) =>
                patchText("phoneDisplay", event.target.value)
              }
              onBlur={flushText}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">{t("email")}</Label>
            <Input
              id="email"
              type="email"
              value={draft.email}
              onChange={(event) => patchText("email", event.target.value)}
              onBlur={flushText}
            />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="address">{t("address")}</Label>
            <Input
              id="address"
              value={draft.address}
              onChange={(event) => patchText("address", event.target.value)}
              onBlur={flushText}
            />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="hours">{t("hours")}</Label>
            <Textarea
              id="hours"
              value={draft.hours}
              rows={3}
              onChange={(event) => patchText("hours", event.target.value)}
              onBlur={flushText}
            />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="telegramUrl">{t("telegramUrl")}</Label>
            <Input
              id="telegramUrl"
              type="url"
              value={draft.telegramUrl}
              onChange={(event) =>
                patchText("telegramUrl", event.target.value)
              }
              onBlur={flushText}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="min-w-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t("sectionCompany")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="companyName">{t("companyName")}</Label>
            <Input
              id="companyName"
              value={draft.companyName}
              onChange={(event) =>
                patchText("companyName", event.target.value)
              }
              onBlur={flushText}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="companyTaxId">{t("companyTaxId")}</Label>
            <Input
              id="companyTaxId"
              value={draft.companyTaxId}
              onChange={(event) =>
                patchText("companyTaxId", event.target.value)
              }
              onBlur={flushText}
            />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="companyLegalName">{t("companyLegalName")}</Label>
            <Input
              id="companyLegalName"
              value={draft.companyLegalName}
              onChange={(event) =>
                patchText("companyLegalName", event.target.value)
              }
              onBlur={flushText}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
