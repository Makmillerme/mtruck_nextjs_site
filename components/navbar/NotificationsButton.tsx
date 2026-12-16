"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useSoftNavOptional } from "@/components/soft-nav/soft-nav";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  INQUIRY_CREATED_EVENT,
  ORDER_REQUEST_CREATED_EVENT,
  STAFF_NOTIFICATIONS_CHANNEL,
  type InquiryCreatedPayload,
  type OrderRequestCreatedPayload,
  type StaffNotificationKind,
} from "@/lib/realtime/channels";
import { getPusherClient } from "@/lib/realtime/pusher-client";
import { cn } from "@/lib/utils";
import { LuBell } from "react-icons/lu";

export type NotificationPreview = {
  id: string;
  kind: StaffNotificationKind;
  phone: string;
  productName: string | null;
  productCode: string | null;
  createdAt: string;
};

export default function NotificationsButton({
  className,
  isStaff = false,
  unreadCount = 0,
  items = [],
}: {
  className?: string;
  isStaff?: boolean;
  unreadCount?: number;
  items?: NotificationPreview[];
}) {
  const t = useTranslations("Admin");
  const pathname = usePathname();
  const router = useRouter();
  const softNav = useSoftNavOptional();
  const onInquiriesPage = pathname.includes("/admin/sales/inquiries");
  const [liveCount, setLiveCount] = useState(unreadCount);
  const [liveItems, setLiveItems] = useState(items);

  useEffect(() => {
    if (!onInquiriesPage) {
      setLiveCount(unreadCount);
      return;
    }
    // Inquiries page marks callback leads read; keep vehicle-request badges.
    const requestUnread = items.filter(
      (item) => item.kind === "vehicle-request"
    ).length;
    setLiveCount(requestUnread);
  }, [unreadCount, onInquiriesPage, items]);

  useEffect(() => {
    setLiveItems(items);
  }, [items]);

  useEffect(() => {
    if (!isStaff) return;
    const pusher = getPusherClient();
    if (!pusher) return;

    const channel = pusher.subscribe(STAFF_NOTIFICATIONS_CHANNEL);
    const prepend = (entry: NotificationPreview) => {
      setLiveCount((prev) => prev + 1);
      setLiveItems((prev) => {
        if (prev.some((item) => item.id === entry.id)) return prev;
        return [entry, ...prev].slice(0, 5);
      });
    };
    const onInquiry = (payload: InquiryCreatedPayload) => {
      prepend({
        id: payload.id,
        kind: payload.kind ?? "inquiry",
        phone: payload.phone,
        productName: payload.productName,
        productCode: payload.productCode,
        createdAt: payload.createdAt,
      });
    };
    const onRequest = (payload: OrderRequestCreatedPayload) => {
      prepend({
        id: payload.id,
        kind: "vehicle-request",
        phone: payload.phone,
        productName: payload.note,
        productCode: null,
        createdAt: payload.createdAt,
      });
    };

    channel.bind(INQUIRY_CREATED_EVENT, onInquiry);
    channel.bind(ORDER_REQUEST_CREATED_EVENT, onRequest);
    return () => {
      channel.unbind(INQUIRY_CREATED_EVENT, onInquiry);
      channel.unbind(ORDER_REQUEST_CREATED_EVENT, onRequest);
      pusher.unsubscribe(STAFF_NOTIFICATIONS_CHANNEL);
    };
  }, [isStaff]);

  /**
   * Soft-nav only — do NOT call mark-read server actions here.
   * Next 16.3.1 races Link/nav + revalidatePath and snaps back to the previous route.
   * Destination pages already mark read (/admin/sales/inquiries mount, /admin/sales?edit=).
   */
  function goTo(
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
    optimistic: () => void
  ) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      optimistic();
      return;
    }
    event.preventDefault();
    optimistic();
    if (softNav) {
      softNav.startTransition(() => router.push(href));
    } else {
      router.push(href);
    }
  }

  const badge =
    liveCount > 0 ? (liveCount > 9 ? "9+" : String(liveCount)) : null;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn("relative", className)}
          aria-label={t("notifications")}
        >
          <LuBell className="size-5" />
          {badge ? (
            /* Outer inherits header ink (same as SVG); ring follows currentColor with header color transition. */
            <span className="absolute right-0.5 top-0.5 rounded-full text-inherit ring-2 ring-current">
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-none text-destructive-foreground">
                {badge}
              </span>
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>{t("notifications")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {!isStaff || liveItems.length === 0 ? (
          <div className="px-2 py-3 text-sm text-muted-foreground">
            {t("notificationsEmpty")}
          </div>
        ) : (
          liveItems.map((item) => {
            const isRequest = item.kind === "vehicle-request";
            const href = isRequest
              ? (`/admin/sales?edit=${item.id}` as const)
              : ("/admin/sales/inquiries" as const);
            return (
              <DropdownMenuItem key={item.id} asChild>
                <Link
                  href={href}
                  className="flex flex-col items-start gap-0.5"
                  onClick={(event) =>
                    goTo(event, href, () => {
                      setLiveItems((prev) =>
                        prev.filter((row) => row.id !== item.id)
                      );
                      setLiveCount((prev) => Math.max(0, prev - 1));
                    })
                  }
                >
                  <span className="text-sm font-medium">
                    {isRequest
                      ? t("notificationsVehicleRequest")
                      : t("notificationsInquiry")}
                  </span>
                  <span className="line-clamp-2 text-xs text-muted-foreground">
                    <span className="font-mono">{item.phone}</span>
                    {item.productName ? ` · ${item.productName}` : ""}
                  </span>
                </Link>
              </DropdownMenuItem>
            );
          })
        )}
        {isStaff ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link
                href="/admin/sales/inquiries"
                onClick={(event) =>
                  goTo(event, "/admin/sales/inquiries", () => {
                    setLiveItems((prev) =>
                      prev.filter((row) => row.kind !== "inquiry")
                    );
                    setLiveCount(
                      liveItems.filter((row) => row.kind === "vehicle-request")
                        .length
                    );
                  })
                }
              >
                {t("notificationsViewAll")}
              </Link>
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
