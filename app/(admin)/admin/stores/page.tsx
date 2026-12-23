"use client";

import * as React from "react";
import { MailIcon, PhoneIcon, StoreIcon } from "lucide-react";

import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { DataTable, type DataTableColumn } from "@/components/admin/data-table";
import {
  FilterSelect,
  ListToolbar,
  SearchInput,
} from "@/components/admin/list-toolbar";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { StatusBadge } from "@/components/admin/status-badge";
import { useToast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin/api";
import { formatDate } from "@/lib/admin/format";
import type { AdminStore } from "@/lib/admin/types";
import { useAdminList, useDebouncedValue } from "@/lib/admin/use-admin-list";

const STORE_STATUSES = [
  { value: "pending_approval", label: "Pending approval" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "inactive", label: "Inactive" },
] as const;

export default function AdminStoresPage() {
  const { showToast } = useToast();
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  const { items, pagination, isLoading, error, setPage, refresh } =
    useAdminList<AdminStore>(adminApi.listStores, {
      q: debouncedSearch,
      status,
    });

  const changeStatus = async (store: AdminStore, nextStatus: string) => {
    setPendingId(store.id);
    try {
      await adminApi.updateStoreStatus(store.id, nextStatus);
      showToast(`${store.name} is now ${nextStatus.replace(/_/g, " ")}.`, "success");
      refresh();
    } catch (cause) {
      showToast(
        cause instanceof Error
          ? cause.message
          : "Could not update the store status.",
        "error",
      );
    } finally {
      setPendingId(null);
    }
  };

  const columns: Array<DataTableColumn<AdminStore>> = [
    {
      key: "store",
      header: "Store",
      cell: (store) => (
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-green-soft text-brand-green">
            <StoreIcon className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-brand-ink">
              {store.name}
            </p>
            <p className="truncate text-xs text-[#7a877e]">
              {store.slug ?? store.id}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "owner",
      header: "Owner",
      cell: (store) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-brand-ink">
            {store.ownerName ?? "Unknown owner"}
          </p>
          <p className="truncate font-mono text-[10px] text-[#9aa79e]">
            {store.ownerUserId || "—"}
          </p>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      cell: (store) => (
        <div className="space-y-0.5 text-xs text-[#6b7a70]">
          <p className="flex items-center gap-1.5">
            <MailIcon className="size-3" aria-hidden="true" />
            {store.email ?? "—"}
          </p>
          <p className="flex items-center gap-1.5">
            <PhoneIcon className="size-3" aria-hidden="true" />
            {store.phone ?? "—"}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (store) => <StatusBadge status={store.status} />,
    },
    {
      key: "created",
      header: "Created",
      cell: (store) => (
        <span className="text-xs whitespace-nowrap text-[#6b7a70]">
          {formatDate(store.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Management",
      className: "text-right",
      cell: (store) => (
        <div className="flex flex-wrap justify-end gap-1.5">
          {store.status !== "approved" ? (
            <ConfirmActionButton
              label="Approve"
              confirmLabel="Approve"
              tone="success"
              disabled={pendingId === store.id}
              onConfirm={() => changeStatus(store, "approved")}
            />
          ) : null}
          {store.status !== "inactive" ? (
            <ConfirmActionButton
              label="Deactivate"
              confirmLabel="Deactivate"
              tone="danger"
              disabled={pendingId === store.id}
              onConfirm={() => changeStatus(store, "inactive")}
            />
          ) : null}
          {store.status === "pending_approval" ? (
            <ConfirmActionButton
              label="Reject"
              confirmLabel="Reject"
              tone="danger"
              disabled={pendingId === store.id}
              onConfirm={() => changeStatus(store, "rejected")}
            />
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <PageHeader
        eyebrow="Admin"
        title="Stores"
        description="Monitor every store and approve, reject or deactivate it. Status changes are persisted in MongoDB."
      />

      <ListToolbar>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search stores by name, slug, email or phone…"
        />
        <FilterSelect
          label="Store status"
          value={status}
          onChange={setStatus}
          allLabel="All statuses"
          options={[...STORE_STATUSES]}
        />
      </ListToolbar>

      <DataTable
        caption="Store records"
        columns={columns}
        rows={items}
        getRowKey={(store) => store.id}
        isLoading={isLoading}
        error={error}
        onRetry={refresh}
        emptyTitle="No stores found"
        emptyDescription="Stores appear here after managers create them."
      />

      <Pagination
        pagination={pagination}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  );
}
