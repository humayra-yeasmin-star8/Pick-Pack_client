"use client";

import * as React from "react";
import { MailIcon, ShieldCheckIcon } from "lucide-react";

import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { DataTable, type DataTableColumn } from "@/components/admin/data-table";
import { FilterSelect, ListToolbar, SearchInput } from "@/components/admin/list-toolbar";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { StatusBadge } from "@/components/admin/status-badge";
import { useToast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin/api";
import { formatDate, humanize, initials } from "@/lib/admin/format";
import type { AccountStatus, AdminUser } from "@/lib/admin/types";
import { useAdminList, useDebouncedValue } from "@/lib/admin/use-admin-list";

type UsersManagementProps = {
  role: "customer" | "store_manager";
  eyebrow?: string;
  title: string;
  description: string;
};

export function UsersManagement({
  role,
  eyebrow = "Admin",
  title,
  description,
}: UsersManagementProps) {
  const { showToast } = useToast();
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [pendingUserId, setPendingUserId] = React.useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  const { items, pagination, isLoading, error, setPage, refresh } =
    useAdminList<AdminUser>(adminApi.listUsers, {
      role,
      status,
      q: debouncedSearch,
    });

  const changeStatus = async (
    user: AdminUser,
    nextStatus: AccountStatus,
  ) => {
    setPendingUserId(user.id);
    try {
      await adminApi.updateUserStatus(user.id, nextStatus);
      showToast(
        `${user.name || user.email} is now ${nextStatus === "blocked" ? "blocked" : "active"}.`,
        "success",
      );
      refresh();
    } catch (cause) {
      showToast(
        cause instanceof Error
          ? cause.message
          : "Could not update the account status.",
        "error",
      );
    } finally {
      setPendingUserId(null);
    }
  };

  const columns: Array<DataTableColumn<AdminUser>> = [
    {
      key: "user",
      header: "Account",
      cell: (user) => (
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-green-soft text-xs font-bold text-brand-green">
            {initials(user.name, user.email)}
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 truncate text-sm font-bold text-brand-ink">
              {user.name || "Unnamed account"}
              {user.emailVerified ? (
                <ShieldCheckIcon
                  className="size-3.5 shrink-0 text-brand-green"
                  aria-label="Email verified"
                />
              ) : null}
            </p>
            <p className="flex items-center gap-1 truncate text-xs text-[#7a877e]">
              <MailIcon className="size-3 shrink-0" aria-hidden="true" />
              {user.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      cell: (user) => (
        <span className="inline-flex rounded-full border border-brand-border bg-[#f7f3e8] px-2.5 py-1 text-[11px] font-semibold text-[#5b6b60]">
          {humanize(user.role)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Account status",
      cell: (user) => <StatusBadge status={user.status} />,
    },
    {
      key: "joined",
      header: "Joined",
      cell: (user) => (
        <span className="text-xs whitespace-nowrap text-[#6b7a70]">
          {formatDate(user.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Management",
      className: "text-right",
      cell: (user) =>
        user.status === "blocked" ? (
          <ConfirmActionButton
            label="Reactivate"
            confirmLabel="Reactivate"
            tone="success"
            disabled={pendingUserId === user.id}
            onConfirm={() => changeStatus(user, "active")}
          />
        ) : (
          <ConfirmActionButton
            label="Block account"
            confirmLabel="Block"
            tone="danger"
            disabled={pendingUserId === user.id}
            onConfirm={() => changeStatus(user, "blocked")}
          />
        ),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <PageHeader eyebrow={eyebrow} title={title} description={description} />

      <ListToolbar>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={`Search ${title.toLowerCase()} by name or email…`}
        />
        <FilterSelect
          label="Account status"
          value={status}
          onChange={setStatus}
          allLabel="All statuses"
          options={[
            { value: "active", label: "Active" },
            { value: "blocked", label: "Blocked" },
          ]}
        />
      </ListToolbar>

      <DataTable
        caption={`${title} accounts`}
        columns={columns}
        rows={items}
        getRowKey={(user) => user.id}
        isLoading={isLoading}
        error={error}
        onRetry={refresh}
        emptyTitle={`No ${title.toLowerCase()} found`}
        emptyDescription="Try a different search term or status filter."
      />

      <Pagination
        pagination={pagination}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  );
}
