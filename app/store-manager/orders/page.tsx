"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeftIcon,
  ClipboardListIcon,
  ShoppingCartIcon,
} from "lucide-react";

import { ErrorState } from "@/components/admin/data-states";
import { formatCurrency, formatNumber } from "@/lib/admin/format";
import { orderStatusLabel } from "@/lib/store-manager/dashboard-data";
import { useStoreManager } from "@/lib/store-manager/useStoreManager";
import type { StoreManagerOrder } from "@/lib/store-manager/types";
import { cn } from "@/lib/utils";

const STATUS_ACTIONS = [
  { value: "confirm", label: "Confirm" },
  { value: "processing", label: "Ready for Delivery" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancel", label: "Cancel" },
] as const;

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

function statusTone(status: string): string {
  switch (status) {
    case "delivered":
      return "bg-brand-green-soft text-brand-green-dark";
    case "cancelled":
    case "canceled":
      return "bg-red-50 text-red-700";
    case "pending":
      return "bg-brand-yellow-soft text-[#92400e]";
    case "confirmed":
    case "packing":
    case "delivery_ongoing":
      return "bg-console-soft text-[#4c5d52]";
    default:
      return "bg-console-soft text-console-muted";
  }
}

function OrdersPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedOrderId = searchParams.get("order");
  const { listOrders, updateOrderStatus } = useStoreManager();

  const [orders, setOrders] = useState<StoreManagerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    listOrders({ page: 1, pageSize: 100 })
      .then((result) => {
        if (!active) return;
        setOrders(result.data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        console.error("Orders list error:", err);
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
  }, [listOrders, reloadToken]);

  const selectedOrder = selectedOrderId
    ? orders.find((order) => order.id === selectedOrderId) ?? null
    : null;

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    if (!window.confirm(`Update order status to ${newStatus}?`)) return;
    try {
      setUpdatingId(orderId);
      setError(null);
      setNotice(null);
      const result = await updateOrderStatus(orderId, newStatus);
      setOrders((previous) =>
        previous.map((order) => (order.id === orderId ? result.data : order)),
      );
      setNotice("Order status updated.");
    } catch (err: unknown) {
      console.error("Update order status error:", err);
      setError(
        err instanceof Error ? err.message : "Unable to update order status.",
      );
    } finally {
      setUpdatingId(null);
    }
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
          {notice ? (
            <p
              role="status"
              className="rounded-xl border border-brand-green/20 bg-brand-green-soft/50 px-4 py-2.5 text-xs font-bold text-brand-green-dark"
            >
              {notice}
            </p>
          ) : null}

          {selectedOrderId && !loading && !selectedOrder ? (
            <div className="rounded-2xl border border-console-line bg-white p-6 text-center shadow-xs">
              <ClipboardListIcon
                aria-hidden="true"
                className="mx-auto size-8 text-console-muted"
              />
              <p className="mt-2 text-sm font-bold text-brand-ink">
                Order not found
              </p>
              <p className="mt-1 text-xs text-console-muted">
                This order may belong to another store or is outside your
                recent order list.
              </p>
              <Link
                href="/store-manager/orders"
                className="mt-4 inline-flex rounded-full bg-brand-green px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-green-dark"
              >
                View all orders
              </Link>
            </div>
          ) : null}

          {selectedOrder ? (
            <div className="rounded-2xl border border-console-line bg-white p-5 shadow-xs sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-console-line pb-4">
                <div>
                  <p className="text-[10px] font-bold tracking-wider text-console-muted uppercase">
                    Order details
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-brand-ink">
                    {selectedOrder.orderNumber}
                  </h2>
                </div>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-bold",
                    statusTone(selectedOrder.status),
                  )}
                >
                  {orderStatusLabel(selectedOrder.status)}
                </span>
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Customer
                  </dt>
                  <dd className="mt-1 font-bold text-brand-ink">
                    {selectedOrder.customerName ?? "N/A"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Placed on
                  </dt>
                  <dd className="mt-1 font-bold text-brand-ink">
                    {formatOrderDate(selectedOrder.placedAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Total
                  </dt>
                  <dd className="mt-1 font-bold text-brand-green-dark">
                    {formatCurrency(
                      selectedOrder.finalTotal,
                      selectedOrder.currency || "BDT",
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Items
                  </dt>
                  <dd className="mt-1 font-bold text-brand-ink">
                    {formatNumber(selectedOrder.itemCount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Payment
                  </dt>
                  <dd className="mt-1 font-bold text-brand-ink">
                    {selectedOrder.paymentStatus} · {selectedOrder.paymentMethod}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                    Delivery
                  </dt>
                  <dd className="mt-1 font-bold text-brand-ink">
                    {selectedOrder.deliveryStatus ?? "—"}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 border-t border-console-line pt-4">
                <p className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                  Update status
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {STATUS_ACTIONS.map((action) => (
                    <button
                      key={action.value}
                      type="button"
                      disabled={updatingId === selectedOrder.id}
                      onClick={() =>
                        handleUpdateStatus(selectedOrder.id, action.value)
                      }
                      className="rounded-full border border-console-line bg-console-canvas px-3 py-1.5 text-[11px] font-bold text-brand-ink transition hover:border-brand-green/40 hover:bg-brand-green-soft/50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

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
                  No orders yet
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
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-1 text-[10px] font-bold",
                              statusTone(order.status),
                            )}
                          >
                            {orderStatusLabel(order.status)}
                          </span>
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
