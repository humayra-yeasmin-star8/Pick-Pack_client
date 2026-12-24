"use client";

import * as React from "react";
import { CreditCardIcon } from "lucide-react";

import { DataTable, type DataTableColumn } from "@/components/admin/data-table";
import {
  FilterSelect,
  ListToolbar,
  SearchInput,
} from "@/components/admin/list-toolbar";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { StatusBadge } from "@/components/admin/status-badge";
import { adminApi } from "@/lib/admin/api";
import { formatCurrency, formatDateTime, humanize } from "@/lib/admin/format";
import type { AdminTransaction } from "@/lib/admin/types";
import { useAdminList, useDebouncedValue } from "@/lib/admin/use-admin-list";

const PAYMENT_STATUSES = [
  { value: "PAID", label: "Paid" },
  { value: "UNPAID", label: "Unpaid" },
  { value: "PENDING", label: "Pending" },
  { value: "INITIATED", label: "Initiated" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "EXPIRED", label: "Expired" },
  { value: "REFUNDED", label: "Refunded" },
] as const;

export default function AdminTransactionsPage() {
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("");
  const debouncedSearch = useDebouncedValue(search);

  const { items, pagination, isLoading, error, setPage, refresh } =
    useAdminList<AdminTransaction>(adminApi.listTransactions, {
      q: debouncedSearch,
      status,
    });

  const columns: Array<DataTableColumn<AdminTransaction>> = [
    {
      key: "transaction",
      header: "Transaction",
      cell: (transaction) => (
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-green-soft text-brand-green">
            <CreditCardIcon className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-mono text-xs font-bold text-brand-ink">
              {transaction.transactionId}
            </p>
            <p className="truncate text-xs text-[#7a877e]">
              {humanize(transaction.gateway)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "order",
      header: "Order",
      cell: (transaction) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-brand-ink">
            {transaction.orderNumber ?? "Unknown order"}
          </p>
          <p className="truncate font-mono text-[10px] text-[#7a877e]">
            {transaction.orderId}
          </p>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      cell: (transaction) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-brand-ink">
            {transaction.customerName ?? "Unknown customer"}
          </p>
          <p className="truncate text-xs text-[#7a877e]">
            {transaction.customerEmail ?? transaction.customerId}
          </p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      className: "text-right",
      cell: (transaction) => (
        <span className="font-bold whitespace-nowrap text-brand-ink">
          {formatCurrency(transaction.amount, transaction.currency)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Payment status",
      cell: (transaction) => <StatusBadge status={transaction.status} />,
    },
    {
      key: "created",
      header: "Created",
      cell: (transaction) => (
        <span className="text-xs whitespace-nowrap text-[#6b7a70]">
          {formatDateTime(transaction.createdAt)}
        </span>
      ),
    },
    {
      key: "paid",
      header: "Paid",
      cell: (transaction) => (
        <span className="text-xs whitespace-nowrap text-[#6b7a70]">
          {formatDateTime(transaction.paidAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <PageHeader
        eyebrow="Admin"
        title="Transactions"
        description="The payment for every order. Cash on delivery is unpaid until the order is delivered."
      />

      <ListToolbar>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by transaction ID…"
        />
        <FilterSelect
          label="Payment status"
          value={status}
          onChange={setStatus}
          allLabel="All statuses"
          options={[...PAYMENT_STATUSES]}
        />
      </ListToolbar>

      <DataTable
        caption="Payment transactions"
        columns={columns}
        rows={items}
        getRowKey={(transaction) => transaction.id}
        isLoading={isLoading}
        error={error}
        onRetry={refresh}
        emptyTitle="No transactions found"
        emptyDescription="Transactions appear here once customers place orders."
      />

      <Pagination
        pagination={pagination}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  );
}
