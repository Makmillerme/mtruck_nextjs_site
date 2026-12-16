"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import AdminTablePagination from "@/components/admin/admin-table-pagination";
import {
  ADMIN_LIST_PAGINATION_KEYS,
  ADMIN_LIST_SEARCH_KEY,
  syncAdminListUrl,
} from "@/lib/admin/list-url";
import { useAdminTablePagination } from "@/lib/admin/use-admin-table-pagination";
import SearchableEntityPicker from "@/components/admin/searchable-entity-picker";
import { Link } from "@/i18n/navigation";
import EmptyList from "@/components/global/EmptyList";
import { CatalogMenuSelect } from "@/components/admin/catalog/catalog-fields";
import { SubmitButton } from "@/components/form/Buttons";
import {
  ConfirmDeleteCallbackIcon,
} from "@/components/form/ConfirmDelete";
import { useOptimisticListRemove } from "@/lib/admin/optimistic-list";
import { notify } from "@/lib/ui/notify";
import type { AdminUserRowDTO } from "@/lib/admin/user-row";
import SheetFormActions from "@/components/admin/sheet-form-actions";
import { syncAdminSheetUrl } from "@/lib/admin/sheet-url";
import FormContainer from "@/components/form/FormContainer";
import FormInput from "@/components/form/FormInput";
import PhoneInput from "@/components/form/phone-input";
import { formatUaPhoneDisplay } from "@/lib/phone-ua";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  tableActionsClassName,
} from "@/components/ui/table";
import {
  archiveAdminUserAction,
  createAdminUserAction,
  deleteAdminUserAdditionalPhoneAction,
  updateAdminUserAction,
} from "@/utils/actions";
import type { ActionState, actionFunction } from "@/utils/types";
import { formatDate } from "@/utils/format";
import {
  AdminListMobileActions,
  AdminListMobileCard,
  AdminListResponsive,
} from "@/components/admin/admin-list-mobile";
import AdminListToolbar, {
  AdminArchiveLink,
  AdminFilterSheet,
} from "@/components/admin/admin-list-toolbar";
import { canMutateUserArchive } from "@/utils/user-roles";
import { LuPen, LuShoppingBag } from "react-icons/lu";

type UserRoleFilter = "all" | AdminUserRow["role"];

const USER_ROLE_FILTERS: readonly UserRoleFilter[] = [
  "all",
  "USER",
  "MANAGER",
  "ADMIN",
];

function parseRoleFilter(value: string | null): UserRoleFilter {
  return USER_ROLE_FILTERS.includes(value as UserRoleFilter)
    ? (value as UserRoleFilter)
    : "all";
}

export type AdminUserRow = AdminUserRowDTO;

function ArchiveUser({
  userId,
  onArchive,
}: {
  userId: string;
  onArchive: (userId: string) => void;
}) {
  return (
    <ConfirmDeleteCallbackIcon
      mode="archive"
      onConfirm={() => onArchive(userId)}
    />
  );
}

function AdminPhoneField({
  label,
  defaultValue = "",
}: {
  label: string;
  defaultValue?: string;
}) {
  const [value, setValue] = useState(() =>
    defaultValue.trim() ? formatUaPhoneDisplay(defaultValue) : ""
  );

  return (
    <div className="mb-2">
      <Label htmlFor="phone">{label}</Label>
      <PhoneInput
        id="phone"
        name="phone"
        value={value}
        onValueChange={setValue}
      />
    </div>
  );
}

function UserFormFields({
  user,
  includePassword = false,
  canManageRoles = false,
  onUserPatched,
}: {
  user?: AdminUserRow;
  includePassword?: boolean;
  canManageRoles?: boolean;
  /** Soft-patch list after deleting an additional phone (keep sheet open). */
  onUserPatched?: (user: AdminUserRow) => void;
}) {
  const t = useTranslations("Admin");
  const tCommon = useTranslations("Common");

  async function removeAdditionalPhone(phone: string) {
    if (!user) return;
    const formData = new FormData();
    formData.set("userId", user.id);
    formData.set("phone", phone);
    const result = await deleteAdminUserAdditionalPhoneAction(
      { message: "" },
      formData
    );
    notify.fromAction(result);
    if (result.ok && result.user) {
      onUserPatched?.(result.user);
    }
  }

  return (
    <div className="grid gap-4">
      <FormInput
        type="text"
        name="name"
        label={t("userName")}
        defaultValue={user?.name ?? ""}
      />
      <FormInput
        type="email"
        name="email"
        label={t("email")}
        defaultValue={user?.email ?? ""}
      />
      <AdminPhoneField
        label={t("phone")}
        defaultValue={user?.phone ?? ""}
      />
      {user && user.additionalPhones.length > 0 ? (
        <div className="grid gap-2">
          <p className="text-sm font-medium">{t("additionalPhones")}</p>
          <ul className="grid gap-1.5 rounded-sm border bg-muted/40 px-3 py-2">
            {user.additionalPhones.map((extraPhone) => (
              <li
                key={extraPhone}
                className="flex items-center justify-between gap-2 text-sm tabular-nums text-foreground"
              >
                <span className="min-w-0 truncate">{extraPhone}</span>
                <ConfirmDeleteCallbackIcon
                  title={t("additionalPhoneRemoveTitle")}
                  description={t("additionalPhoneRemoveDescription", {
                    phone: extraPhone,
                  })}
                  confirmLabel={tCommon("confirmDelete")}
                  className="size-8 shrink-0 cursor-pointer text-muted-foreground hover:text-destructive"
                  iconClassName="size-3.5"
                  onConfirm={() => removeAdditionalPhone(extraPhone)}
                />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {canManageRoles ? (
        <CatalogMenuSelect
          name="role"
          label={t("role")}
          searchable={false}
          defaultValue={user?.role ?? "USER"}
          options={[
            { value: "USER", label: t("roleUser") },
            { value: "MANAGER", label: t("roleManager") },
            { value: "ADMIN", label: t("roleAdmin") },
          ]}
        />
      ) : null}
      {includePassword ? (
        <FormInput
          type="password"
          name="password"
          label={t("userPassword")}
          defaultValue=""
        />
      ) : null}
      {user?.userCode ? (
        <div className="grid gap-2">
          <p className="text-sm font-medium">{t("userCode")}</p>
          <p className="rounded-sm border bg-muted/40 px-3 py-2 text-sm tabular-nums">
            {user.userCode}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export default function AdminUsersView({
  items,
  locale,
  createOpen,
  editId,
  editFallback,
  currentUserId,
  canManageRoles = false,
  canDelete = false,
}: {
  items: AdminUserRow[];
  locale: string;
  createOpen: boolean;
  editId?: string;
  editFallback?: AdminUserRow;
  currentUserId: string;
  canManageRoles?: boolean;
  canDelete?: boolean;
}) {
  const t = useTranslations("Admin");
  const [listItems, setListItems] = useState(items);
  useEffect(() => {
    setListItems(items);
  }, [items]);
  const { optimisticItems, removeOptimistically } =
    useOptimisticListRemove(listItems);
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(
    () => searchParams.get(ADMIN_LIST_SEARCH_KEY) ?? ""
  );
  const [roleFilter, setRoleFilter] = useState<UserRoleFilter>(() =>
    parseRoleFilter(searchParams.get("role"))
  );
  const [sheetCreateOpen, setSheetCreateOpen] = useState(createOpen);
  const [sheetSavePending, setSheetSavePending] = useState(false);

  const paginationResetKey = useMemo(
    () =>
      JSON.stringify({
        search: search.trim(),
        role: roleFilter,
      }),
    [search, roleFilter]
  );

  const roleOptions = [
    { value: "all", label: t("filterRoleAll"), keywords: [] as string[] },
    { value: "USER", label: t("roleUser"), keywords: [] },
    { value: "MANAGER", label: t("roleManager"), keywords: [] },
    ...(canManageRoles
      ? [{ value: "ADMIN", label: t("roleAdmin"), keywords: [] }]
      : []),
  ];
  const [sheetEditId, setSheetEditId] = useState<string | undefined>(editId);

  function canEditUser(user: AdminUserRow) {
    return canManageRoles || user.role === "USER";
  }

  function canArchiveUser(user: AdminUserRow) {
    return canDelete && canMutateUserArchive(user, currentUserId);
  }

  const editUser = useMemo(() => {
    const found =
      listItems.find((item) => item.id === sheetEditId) ??
      (editFallback && editFallback.id === sheetEditId ? editFallback : null);
    if (!found || !canEditUser(found)) return null;
    return found;
  }, [listItems, sheetEditId, editFallback, canManageRoles]);

  function patchUserInList(saved: AdminUserRow) {
    setListItems((prev) => {
      const index = prev.findIndex((item) => item.id === saved.id);
      if (index >= 0) {
        const next = [...prev];
        next[index] = saved;
        return next;
      }
      return [saved, ...prev];
    });
  }

  function onUserSaved(state: ActionState) {
    if (!state.user) return;
    patchUserInList(state.user);
    setSheetSavePending(false);
    setSheetCreateOpen(false);
    setSheetEditId(undefined);
    syncAdminSheetUrl({});
  }

  function onUserArchived(state: ActionState) {
    if (state.ok === false) return;
    const id = sheetEditId;
    if (!id) return;
    setListItems((prev) => prev.filter((item) => item.id !== id));
    setSheetSavePending(false);
    setSheetEditId(undefined);
    syncAdminSheetUrl({});
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return optimisticItems.filter((item) => {
      if (roleFilter !== "all" && item.role !== roleFilter) return false;
      if (!q) return true;
      const hay = `${item.name} ${item.email} ${item.phone ?? ""} ${item.userCode}`
        .toLowerCase();
      return hay.includes(q);
    });
  }, [optimisticItems, search, roleFilter]);

  const {
    page,
    pageSize,
    pageCount,
    pagedItems,
    setPage,
    setPageSize,
    paginationParams,
    showPagination,
  } = useAdminTablePagination(filtered, paginationResetKey);

  useEffect(() => {
    syncAdminListUrl(["role", ADMIN_LIST_SEARCH_KEY, ...ADMIN_LIST_PAGINATION_KEYS], {
      role: roleFilter === "all" ? undefined : roleFilter,
      [ADMIN_LIST_SEARCH_KEY]: search.trim() || undefined,
      ...paginationParams,
    });
  }, [roleFilter, search, paginationParams]);

  function setCreateOpen(open: boolean) {
    if (!open && sheetSavePending) return;
    setSheetCreateOpen(open);
    if (open) {
      setSheetEditId(undefined);
      syncAdminSheetUrl({ create: true });
      return;
    }
    syncAdminSheetUrl({});
  }

  function setEditOpen(open: boolean, userId?: string) {
    if (!open && sheetSavePending) return;
    if (open && userId) {
      setSheetCreateOpen(false);
      setSheetEditId(userId);
      syncAdminSheetUrl({ edit: userId });
      return;
    }
    setSheetEditId(undefined);
    syncAdminSheetUrl({});
  }

  const archiveUser =
    editUser != null
      ? (archiveAdminUserAction.bind(null, {
          userId: editUser.id,
        }) as unknown as actionFunction)
      : undefined;

  return (
    <section className="grid w-full min-w-0 grid-cols-1 gap-6">
      <AdminListToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={t("searchUsersPlaceholder")}
        createLabel={t("createUser")}
        onCreate={() => setCreateOpen(true)}
        filterSheet={
          <AdminFilterSheet
            label={t("filter")}
            count={roleFilter === "all" ? 0 : 1}
            clearLabel={t("clearFilters")}
            applyLabel={t("filterApply")}
            onClear={() => setRoleFilter("all")}
          >
            <SearchableEntityPicker
              name="users-filter-role"
              label={t("role")}
              placeholder={t("filterRoleAll")}
              searchPlaceholder={t("role")}
              emptyLabel="—"
              options={roleOptions}
              value={roleFilter}
              onValueChange={(value) => setRoleFilter(parseRoleFilter(value))}
              allowClear={false}
            />
          </AdminFilterSheet>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {t("totalUsers", { count: filtered.length })}
        </p>
        <AdminArchiveLink
          href="/admin/archive?tab=users"
          label={t("archive")}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyList />
      ) : (
        <AdminListResponsive
          mobile={pagedItems.map((item) => {
            const roleLabel =
              item.role === "ADMIN"
                ? t("roleAdmin")
                : item.role === "MANAGER"
                  ? t("roleManager")
                  : t("roleUser");
            return (
              <AdminListMobileCard
                key={item.id}
                title={item.name}
                subtitle={`${item.userCode} · ${item.email}`}
                onActivateAction={
                  canEditUser(item)
                    ? () => setEditOpen(true, item.id)
                    : undefined
                }
                actions={
                  <AdminListMobileActions>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="cursor-pointer text-muted-foreground"
                      asChild
                    >
                      <Link
                        href={`/admin/sales?create=1&userId=${item.id}`}
                        aria-label={t("createOrderForUser")}
                      >
                        <LuShoppingBag className="size-4" aria-hidden />
                      </Link>
                    </Button>
                    {canArchiveUser(item) && !item.archivedAt ? (
                      <ArchiveUser
                        userId={item.id}
                        onArchive={(userId) =>
                          removeOptimistically(userId, () =>
                            archiveAdminUserAction({ userId })
                          )
                        }
                      />
                    ) : null}
                  </AdminListMobileActions>
                }
                meta={
                  <>
                    <p>{item.phone || "—"}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          item.role === "USER" ? "secondary" : "default"
                        }
                      >
                        {roleLabel}
                      </Badge>
                      <span>{formatDate(new Date(item.createdAt), locale)}</span>
                    </div>
                  </>
                }
              />
            );
          })}
          desktop={
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("userCode")}</TableHead>
                  <TableHead>{t("userName")}</TableHead>
                  <TableHead>{t("email")}</TableHead>
                  <TableHead>{t("phone")}</TableHead>
                  <TableHead>{t("role")}</TableHead>
                  <TableHead>{t("date")}</TableHead>
                  <TableHead className={tableActionsClassName}>
                    {t("actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="tabular-nums">{item.userCode}</TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.email}</TableCell>
                    <TableCell>{item.phone || "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.role === "USER" ? "secondary" : "default"
                        }
                      >
                        {item.role === "ADMIN"
                          ? t("roleAdmin")
                          : item.role === "MANAGER"
                            ? t("roleManager")
                            : t("roleUser")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {formatDate(new Date(item.createdAt), locale)}
                    </TableCell>
                    <TableCell className={tableActionsClassName}>
                      <AdminListMobileActions>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="cursor-pointer text-muted-foreground"
                          asChild
                        >
                          <Link
                            href={`/admin/sales?create=1&userId=${item.id}`}
                            aria-label={t("createOrderForUser")}
                          >
                            <LuShoppingBag className="size-4" aria-hidden />
                          </Link>
                        </Button>
                        {canEditUser(item) ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="cursor-pointer text-muted-foreground"
                            onClick={() => setEditOpen(true, item.id)}
                            aria-label={t("editUser")}
                          >
                            <LuPen className="size-4" aria-hidden />
                          </Button>
                        ) : null}
                        {canArchiveUser(item) && !item.archivedAt ? (
                          <ArchiveUser
                            userId={item.id}
                            onArchive={(userId) =>
                              removeOptimistically(userId, () =>
                                archiveAdminUserAction({ userId })
                              )
                            }
                          />
                        ) : null}
                      </AdminListMobileActions>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          }
        />
      )}

      {showPagination ? (
        <AdminTablePagination
          page={page}
          pageCount={pageCount}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      ) : null}

      <Sheet open={sheetCreateOpen} onOpenChange={setCreateOpen}>
        <SheetContent>
          <div className="grid gap-6">
            <SheetHeader>
              <SheetTitle>{t("createUserSheetTitle")}</SheetTitle>
              <SheetDescription>{t("createUserSheetLede")}</SheetDescription>
            </SheetHeader>
            <FormContainer
              action={createAdminUserAction}
              onSuccess={onUserSaved}
              onPendingChange={setSheetSavePending}
            >
              <div className="grid gap-6">
                <UserFormFields
                  includePassword
                  canManageRoles={canManageRoles}
                />
                <SubmitButton text={t("submitCreateUser")} className="w-full sm:w-fit" />
              </div>
            </FormContainer>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet
        open={Boolean(editUser)}
        onOpenChange={(open) => setEditOpen(open, editUser?.id)}
      >
        <SheetContent>
          <div className="grid gap-6">
            <SheetHeader>
              <SheetTitle>{t("editUserSheetTitle")}</SheetTitle>
              <SheetDescription>{t("editUserSheetLede")}</SheetDescription>
            </SheetHeader>
            {editUser ? (
              <>
                <FormContainer
                  action={updateAdminUserAction}
                  onSuccess={onUserSaved}
                  onPendingChange={setSheetSavePending}
                >
                  <input type="hidden" name="id" value={editUser.id} />
                  <div className="grid gap-6">
                    <UserFormFields
                      user={editUser}
                      canManageRoles={canManageRoles}
                      onUserPatched={patchUserInList}
                    />
                    <SheetFormActions
                      saveLabel={t("submitUpdate")}
                      deleteFormId={
                        canArchiveUser(editUser) && !editUser.archivedAt
                          ? "archive-user-form"
                          : undefined
                      }
                    />
                  </div>
                </FormContainer>
                {canArchiveUser(editUser) && archiveUser && !editUser.archivedAt ? (
                  <FormContainer
                    id="archive-user-form"
                    className="hidden"
                    action={archiveUser}
                    onSuccess={onUserArchived}
                    onPendingChange={setSheetSavePending}
                  >
                    <input type="hidden" name="userId" value={editUser.id} />
                  </FormContainer>
                ) : null}
              </>
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
}
