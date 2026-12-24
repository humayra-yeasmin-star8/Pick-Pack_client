"use client";

import * as React from "react";
import { EyeIcon, ShoppingCartIcon } from "lucide-react";

import { DataTable, type DataTableColumn } from "@/components/admin/data-table";
import { LoadingState, ErrorState } from "@/components/admin/data-states";
import {
  FilterSelect,
  ListToolbar,
  SearchInput,
} from "@/components/admin/list-toolbar";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { StatusBadge } from "@/components/admin/status-badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { adminApi } from "@/lib/admin/api";
import {
  formatCurrency,
  formatDateTime,
  formatNumber,
} from "@/lib/admin/format";
import type { AdminOrder, AdminOrderDetail } from "@/lib/admin/types";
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

function OrderDetailSheet({
  orderId,
  onOpenChange,
}: {
  orderId: string | null;
  onOpenChange: (open: boolean) => void;
}) {
  const [detail, setDetail] = React.useState<AdminOrderDetail | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!orderId) {
      setDetail(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    adminApi
      .getOrder(orderId)
      .then((result) => {
        if (!cancelled) setDetail(result.data);
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load this order.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const address = detail?.deliveryAddress
    ? Object.entries(detail.deliveryAddress)
        .filter(([, value]) => value !== null && value !== undefined && value !== "")
        .map(([key, value]) => ({
          key,
          value: typeof value === "object" ? JSON.stringify(value) : String(value),
        }))
    : [];

  return (
    <Sheet open={orderId !== null} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto bg-[#faf8f1] sm:max-w-lg"
      >
        <SheetHeader className="border-b border-brand-border bg-white">
          <SheetTitle className="text-base font-extrabold text-brand-ink">
            {detail?.orderNumber ?? "Order details"}
          </SheetTitle>
          <SheetDescription className="text-xs text-[#6b7a70]">
            Read-only order view. Delivery status is updated by store managers.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 p-4">
          {isLoading ? <LoadingState label="Loading order…" /> : null}
          {error ? <ErrorState message={error} /> : null}

          {detail && !isLoading ? (
            <>
              <section className="rounded-2xl border border-brand-border bg-white p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={detail.status} />
                  <StatusBadge status={detail.paymentStatus} />
                  <span className="inline-flex rounded-full border border-brand-border bg-[#f7f3e8] px-2.5 py-1 text-[11px] font-semibold text-[#5b6b60]">
                    {detail.paymentMethod || "Payment"}
                  </span>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="min-w-0">
                    <dt className="text-[10px] font-bold tracking-wider text-[#9aa79e] uppercase">
                      Customer
                    </dt>
                    <dd className="truncate font-semibold text-brand-ink">
                      {detail.customerName ?? "Unknown"}
                    </dd>
                    <dd className="truncate text-xs text-[#7a877e]">
                      {detail.customerEmail ?? detail.customerId}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[10px] font-bold tracking-wider text-[#9aa79e] uppercase">
                      Store
                    </dt>
                    <dd className="truncate font-semibold text-brand-ink">
                      {detail.storeName ?? "Unknown store"}
                    </dd>
                    <dd className="truncate font-mono text-[10px] text-[#7a877e]">
                      {detail.storeId}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-bold tracking-wider text-[#9aa79e] uppercase">
                      Placed
                    </dt>
                    <dd className="text-xs text-[#5b6b60]">
                      {formatDateTime(detail.placedAt ?? detail.createdAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-bold tracking-wider text-[#9aa79e] uppercase">
                      Items
                    </dt>
                    <dd className="text-xs text-[#5b6b60]">
                      {formatNumber(detail.itemCount)}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-2xl border border-brand-border bg-white p-4">
                <h3 className="text-xs font-bold tracking-wider text-[#7a877e] uppercase">
                  Line items
                </h3>
                {detail.items.length === 0 ? (
                  <p className="mt-2 text-sm text-[#6b7a70]">
                    No line items recorded.
                  </p>
                ) : (
                  <ul className="mt-2 divide-y divide-[#f0eadc]">
                    {detail.items.map((item, index) => (
                      <li
                        key={`${item.productId}-${index}`}
                        className="flex items-center justify-between gap-3 py-2 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-brand-ink">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#7a877e]">
                            {formatCurrency(item.unitPrice)} × {item.quantity}
                          </p>
                        </div>
                        <span className="shrink-0 font-bold text-brand-ink">
                          {formatCurrency(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl border border-brand-border bg-white p-4">
                <h3 className="text-xs font-bold tracking-wider text-[#7a877e] uppercase">
                  Pricing
                </h3>
                <dl className="mt-2 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#6b7a70]">Subtotal</dt>
                    <dd className="font-semibold text-brand-ink">
                      {formatCurrency(detail.pricing.subtotal, detail.pricing.currency)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#6b7a70]">Discount</dt>
                    <dd className="font-semibold text-brand-ink">
                      −{formatCurrency(detail.pricing.discountTotal, detail.pricing.currency)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#6b7a70]">Delivery</dt>
                    <dd className="font-semibold text-brand-ink">
                      {formatCurrency(detail.pricing.deliveryCharge, detail.pricing.currency)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-[#f0eadc] pt-1.5">
                    <dt className="font-bold text-brand-ink">Total</dt>
                    <dd className="font-extrabold text-brand-green">
                      {formatCurrency(detail.pricing.finalTotal, detail.pricing.currency)}
                    </dd>
                  </div>
                </dl>
              </section>

              {address.length > 0 ? (
                <section className="rounded-2xl border border-brand-border bg-white p-4">
                  <h3 className="text-xs font-bold tracking-wider text-[#7a877e] uppercase">
                    Delivery address
                  </h3>
                  <dl className="mt-2 grid grid-cols-[7rem_1fr] gap-x-3 gap-y-1 text-sm">
                    {address.map((entry) => (
                      <React.Fragment key={entry.key}>
                        <dt className="text-xs text-[#9aa79e] capitalize">
                          {entry.key}
                        </dt>
                        <dd className="min-w-0 break-words text-brand-ink">
                          {entry.value}
                        </dd>
                      </React.Fragment>
                    ))}
                  </dl>
                </section>
              ) : null}

              {detail.statusHistory.length > 0 ? (
                <section className="rounded-2xl border border-brand-border bg-white p-4">
                  <h3 className="text-xs font-bold tracking-wider text-[#7a877e] uppercase">
                    Status history
                  </h3>
                  <ol className="mt-3 space-y-3">
                    {detail.statusHistory.map((event, index) => (
                      <li key={index} className="flex gap-3">
                        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-green" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-brand-ink">
                            {event.status}
                          </p>
                          <p className="text-xs text-[#7a877e]">
                            {formatDateTime(event.at)}
                            {event.role ? ` · ${event.role}` : ""}
                          </p>
                          {event.note ? (
                            <p className="text-xs text-[#6b7a70]">{event.note}</p>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              ) : null}
            </>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function AdminOrdersPage() {
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [paymentStatus, setPaymentStatus] = React.useState("");
  const [activeOrderId, setActiveOrderId] = React.useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  const { items, pagination, isLoading, error, setPage, refresh } =
    useAdminList<AdminOrder>(adminApi.listOrders, {
      q: debouncedSearch,
      status,
      paymentStatus,
    });

  const columns: Array<DataTableColumn<AdminOrder>> = [
    {
      key: "order",
      header: "Order",
      cell: (order) => (
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-green-soft text-brand-green">
            <ShoppingCartIcon className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-brand-ink">
              {order.orderNumber}
            </p>
            <p className="truncate text-xs text-[#7a877e]">
              {order.itemCount} item{order.itemCount === 1 ? "" : "s"} ·{" "}
              {order.paymentMethod}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      cell: (order) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-brand-ink">
            {order.customerName ?? "Unknown customer"}
          </p>
          <p className="truncate text-xs text-[#7a877e]">
            {order.customerEmail ?? order.customerId}
          </p>
        </div>
      ),
    },
    {
      key: "store",
      header: "Store",
      cell: (order) => (
        <span className="truncate text-xs text-[#6b7a70]">
          {order.storeName ?? order.storeId}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (order) => <StatusBadge status={order.status} />,
    },
    {
      key: "payment",
      header: "Payment",
      cell: (order) => <StatusBadge status={order.paymentStatus} />,
    },
    {
      key: "total",
      header: "Total",
      className: "text-right",
      cell: (order) => (
        <span className="font-bold whitespace-nowrap text-brand-ink">
          {formatCurrency(order.finalTotal, order.currency)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Details",
      className: "text-right",
      cell: (order) => (
        <button
          type="button"
          onClick={() => setActiveOrderId(order.id)}
          className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-white px-3 py-1.5 text-xs font-bold text-brand-ink transition hover:bg-[#f7f3e8]"
        >
          <EyeIcon className="size-3.5" />
          View
        </button>
      ),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <PageHeader
        eyebrow="Admin"
        title="Orders"
        description="Every order across the marketplace. Open an order to inspect its items, pricing, address and status history."
      />

      <ListToolbar>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search orders by number or customer…"
        />
        <FilterSelect
          label="Payment status"
          value={paymentStatus}
          onChange={setPaymentStatus}
          allLabel="All payments"
          options={[...PAYMENT_STATUSES]}
        />
      </ListToolbar>

      <DataTable
        caption="Marketplace orders"
        columns={columns}
        rows={items}
        getRowKey={(order) => order.id}
        isLoading={isLoading}
        error={error}
        onRetry={refresh}
        emptyTitle="No orders found"
        emptyDescription="Orders appear here once customers check out."
      />

      <Pagination
        pagination={pagination}
        onPageChange={setPage}
        isLoading={isLoading}
      />

      <OrderDetailSheet
        orderId={activeOrderId}
        onOpenChange={(open) => {
          if (!open) setActiveOrderId(null);
        }}
      />
    </div>
  );
}
