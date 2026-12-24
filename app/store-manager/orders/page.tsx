"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeftIcon,
  ClipboardListIcon,
  ShoppingCartIcon,
} from "lucide-react";

import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { ErrorState } from "@/components/admin/data-states";
import { FilterSelect } from "@/components/admin/list-toolbar";
import { Pagination } from "@/components/admin/pagination";
import { StatusBadge } from "@/components/admin/status-badge";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatNumber, humanize, ORDER_STATUSES } from "@/lib/admin/format";
import { useStoreManager } from "@/lib/store-manager/useStoreManager";
import type { PaginationMeta, StoreManagerOrder } from "@/lib/store-manager/types";
import { cn } from "@/lib/utils";

const ADDRESS_FIELDS = ["fullName", "phone", "addressLine", "area", "city", "postalCode"];

/** Button text for moving an order to each status. */
const ACTION_LABELS: Record<string, string> = {
  confirmed: "Confirm order",
  packing: "Start packing",
  ready_for_delivery: "Ready for delivery",
  delivery_ongoing: "Out for delivery",
  delivered: "Mark delivered",
  cancelled: "Cancel order",
};

const STATUS_OPTIONS = ORDER_STATUSES.map((value) => ({ value, label: humanize(value) }));

function formatOrderDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

function OrdersPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedOrderId = searchParams.get("order");
  const { listOrders, getOrder, updateOrderStatus } = useStoreManager();

  const { showToast } = useToast();
  const [orders, setOrders] = useState<StoreManagerOrder[]>([]);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<StoreManagerOrder | null>(null);
  const [missingOrderId, setMissingOrderId] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    listOrders({ page, pageSize: 20, status })
      .then((result) => {
        if (!active) return;
        setOrders(result.data);
        setPagination(result.pagination);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Unable to load your orders.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [listOrders, page, status, reloadToken]);

  // Loaded by itself so a link works for an order on any page.
  useEffect(() => {
    if (!selectedOrderId) return;
    let active = true;
    getOrder(selectedOrderId).then(
      (result) => active && setSelectedOrder(result.data),
      () => active && setMissingOrderId(selectedOrderId),
    );
    return () => {
      active = false;
    };
  }, [getOrder, selectedOrderId, reloadToken]);

  const order =
    selectedOrder && selectedOrder.id === selectedOrderId ? selectedOrder : null;

  const handleUpdateStatus = async (orderId: string, next: string) => {
    try {
      const { data } = await updateOrderStatus(orderId, next);
      showToast(`${data.orderNumber} is now ${humanize(data.status).toLowerCase()}.`, "success");
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Unable to update order status.",
        "error",
      );
    }
    setReloadToken((token) => token + 1);
  };

  return (
    <section className="mx-auto w-full max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-console-line bg-white px-5 py-4 shadow-[0_6px_20px_-18px_rgba(20,38,28,0.35)] sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-green-soft text-brand-green">
            <ShoppingCartIcon aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-brand-ink sm:text-lg">
              Orders
            </h1>
            <p className="mt-0.5 text-xs text-console-muted">
              Track customer orders and update fulfillment status.
            </p>
          </div>
        </div>
        {selectedOrderId ? (
          <button
            type="button"
            onClick={() => router.push("/store-manager/orders")}
            className="inline-flex items-center gap-1.5 rounded-full border border-console-line bg-white px-3.5 py-2 text-xs font-bold text-brand-ink transition hover:border-brand-green/40 hover:bg-brand-green-soft/50"
          >
            <ArrowLeftIcon aria-hidden="true" className="size-3.5" />
            All orders
          </button>
        ) : null}
      </div>

      {error ? (
        <ErrorState
          message={error}
          onRetry={() => {
            setLoading(true);
            setReloadToken((token) => token + 1);
          }}
        />
      ) : (
        <>
          {selectedOrderId && missingOrderId === selectedOrderId ? (
            <div className="rounded-2xl border border-console-line bg-white p-6 text-center shadow-xs">
              <ClipboardListIcon
                aria-hidden="true"
                className="mx-auto size-8 text-console-muted"
              />
              <p className="mt-2 text-sm font-bold text-brand-ink">
                Order not found
              </p>
              <p className="mt-1 text-xs text-console-muted">
                It may belong to another store.
              </p>
              <Link
                href="/store-manager/orders"
                className="mt-4 inline-flex rounded-full bg-brand-green px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-green-dark"
              >
                View all orders
              </Link>
            </div>
          ) : null}

          {order ? (
            <div className="rounded-2xl border border-console-line bg-white p-5 shadow-xs sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-console-line pb-4">
                <div>
                  <p className="text-[10px] font-bold tracking-wider text-console-muted uppercase">
                    Order details
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-brand-ink">
                    {order.orderNumber}
                  </h2>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Customer
                  </dt>
                  <dd className="mt-1 font-bold text-brand-ink">
                    {order.customerName ?? "N/A"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Placed on
                  </dt>
                  <dd className="mt-1 font-bold text-brand-ink">
                    {formatOrderDate(order.placedAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Total
                  </dt>
                  <dd className="mt-1 font-bold text-brand-green-dark">
                    {formatCurrency(
                      order.finalTotal,
                      order.currency || "BDT",
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Items
                  </dt>
                  <dd className="mt-1 font-bold text-brand-ink">
                    {formatNumber(order.itemCount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Payment
                  </dt>
                  <dd className="mt-1 font-bold text-brand-ink">
                    {humanize(order.paymentStatus)} · {humanize(order.paymentMethod)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Delivery
                  </dt>
                  <dd className="mt-1 font-bold text-brand-ink">
                    {humanize(order.deliveryStatus)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 grid gap-5 border-t border-console-line pt-4 sm:grid-cols-2">
                <div>
                  <h3 className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Products to pack
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {order.items.map((item, index) => (
                      <li key={index} className="flex justify-between gap-3">
                        <span className="text-brand-ink">
                          {item.quantity} × {item.name}
                          {item.unit ? (
                            <span className="text-console-muted"> ({item.unit})</span>
                          ) : null}
                        </span>
                        <span className="font-bold text-brand-ink">
                          {formatCurrency(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Deliver to
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-brand-ink">
                    {ADDRESS_FIELDS.map((field) => order.deliveryAddress?.[field])
                      .filter((value) => typeof value === "string" && value)
                      .join(", ") || "Not recorded"}
                  </p>
                  {order.customerNote ? (
                    <p className="mt-1 text-sm text-console-muted">
                      Note: {order.customerNote}
                    </p>
                  ) : null}
                </div>
              </div>

              {order.nextStatuses.length > 0 ? (
                <div className="mt-5 border-t border-console-line pt-4">
                  <h3 className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Update status
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {order.nextStatuses.map((next) => (
                      <ConfirmActionButton
                        // A new key closes any open confirmation after an update.
                        key={`${order.status}-${next}`}
                        label={ACTION_LABELS[next] ?? humanize(next)}
                        confirmLabel={
                          next === "delivered" && order.paymentMethod === "cod"
                            ? "Yes, delivered and cash received"
                            : "Yes, confirm"
                        }
                        tone={next === "cancelled" ? "danger" : "success"}
                        onConfirm={() => handleUpdateStatus(order.id, next)}
                      />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <FilterSelect
            label="Order status"
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            allLabel="All orders"
            options={STATUS_OPTIONS}
            className="block w-48"
          />

          <div className="overflow-hidden rounded-2xl border border-console-line bg-white shadow-[0_6px_20px_-18px_rgba(20,38,28,0.35)]">
            {loading ? (
              <p className="p-6 text-center text-sm text-console-muted">
                Loading orders...
              </p>
            ) : orders.length === 0 ? (
              <div className="p-8 text-center">
                <ClipboardListIcon
                  aria-hidden="true"
                  className="mx-auto size-8 text-console-muted"
                />
                <p className="mt-2 text-sm font-bold text-brand-ink">
                  {status ? "No orders with this status" : "No orders yet"}
                </p>
                <p className="mt-1 text-xs text-console-muted">
                  Customer orders for your store will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-console-line bg-console-canvas/70 text-[10px] font-bold tracking-wider text-console-muted uppercase">
                      <th scope="col" className="px-5 py-3">
                        Order
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Customer
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Placed
                      </th>
                      <th scope="col" className="px-4 py-3 text-right">
                        Total
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Status
                      </th>
                      <th scope="col" className="px-5 py-3 text-right">
                        Details
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-console-line">
                    {orders.map((order) => (
                      <tr
                        key={order.id}
                        className={cn(
                          "transition-colors hover:bg-console-canvas/60",
                          selectedOrderId === order.id && "bg-brand-green-soft/30",
                        )}
                      >
                        <td className="px-5 py-3.5 text-xs font-bold text-brand-ink">
                          <Link
                            href={`/store-manager/orders?order=${encodeURIComponent(order.id)}`}
                            className="transition hover:text-brand-green-dark hover:underline"
                          >
                            {order.orderNumber}
                          </Link>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-brand-ink">
                          {order.customerName ?? "N/A"}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-console-muted">
                          {formatOrderDate(order.placedAt)}
                        </td>
                        <td className="px-4 py-3.5 text-right text-xs font-bold tabular-nums text-brand-ink">
                          {formatCurrency(order.finalTotal, order.currency || "BDT")}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Link
                            href={`/store-manager/orders?order=${encodeURIComponent(order.id)}`}
                            className="text-[11px] font-bold text-brand-green-dark transition hover:underline"
                          >
                            View details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} isLoading={loading} />
        </>
      )}
    </section>
  );
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <p className="mx-auto max-w-5xl p-6 text-center text-sm text-console-muted">
          Loading orders...
        </p>
      }
    >
      <OrdersPageContent />
    </Suspense>
  );
}
