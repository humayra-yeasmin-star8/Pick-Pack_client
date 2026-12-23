"use client";

import { useEffect, useState } from "react";
import { useStoreManager } from "@/lib/store-manager/useStoreManager";
import {
  ShoppingCartIcon,
  ClipboardCheckIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "lucide-react";

type OrderStatusLabel = {
  label: string;
  color: string;
};

const ORDER_STATUS_LABELS: Record<string, OrderStatusLabel> = {
  pending: { label: "Pending", color: "text-slate-400" },
  confirmed: { label: "Confirmed", color: "text-primary-500" },
  cancelled: { label: "Cancelled", color: "text-red-500" },
  packing: { label: "Packing", color: "text-orange-500" },
  delivery_ongoing: { label: "Out for Delivery", color: "text-blue-500" },
  delivered: { label: "Delivered", color: "text-green-500" },
};

export function OrdersPage() {
  const {
    listOrders,
    updateOrderStatus,
  } = useStoreManager();

  const [orders, setOrders] = useState<{
    id: string;
    orderNumber: string;
    customerName: string | null;
    status: string;
    deliveryStatus: string | null;
    paymentStatus: string;
    finalTotal: number;
    placedAt: string | null;
  }[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await listOrders({ page: 1, pageSize: 10 });
        setOrders(data);
      } catch (err) {
        console.error("Orders list error:", err);
      }
    }
    load();
  }, [listOrders]);

  const statusLabel = (status: string) => {
    const mapped = ORDER_STATUS_LABELS[status];
    return mapped ? mapped.label : status;
  };

  const statusColor = (status: string) => {
    const mapped = ORDER_STATUS_LABELS[status];
    return mapped ? mapped.color : "text-slate-500";
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    if (!window.confirm(`Update order status to ${newStatus}?`)) return;
    try {
      const { data } = await updateOrderStatus(orderId, newStatus);
      setOrders(
        orders.map((o) => (o.id === orderId ? data.data : o))
      );
    } catch (err) {
      console.error("Update order status error:", err);
    }
  };

  return (
    <section className="prose max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">
        Orders <ShoppingCartIcon className="inline ml-2 h-4 w-4" />
      </h1>

      {orders.length === 0 && (
        <p className="text-slate-500">No orders found</p>
      )}

      <ul className="divide-y divide-slate-200">
        {orders.map((order) => (
          <li key={order.id} className="py-4 flex items-start gap-4">
            <div className="w-10 h-10 rounded bg-slate-100 flex items-center justify-center shrink-0">
              {order.customerName
                ? order.customerName.split(" ")[0][0]
                : "?"}
            </div>

            <div className="flex-1 min-w-0">
              <div className="font-medium">{order.orderNumber}</div>
              <div className="text-sm text-slate-500">
                Customer: {order.customerName || "N/A"}
              </div>
              <div className="text-sm text-slate-500">
                Placed: {order.placedAt || "—"}
              </div>
            </div>

            <div className="flex shrink-0 gap-2">
              <span
                className={`px-2 py-1 text-xs rounded ${statusColor(order.status)}`}
              >
                {statusLabel(order.status)}
              </span>
              {order.deliveryStatus && (
                <span
                  className={`px-2 py-1 text-xs rounded ${statusColor(order.deliveryStatus)}`}
                >
                  {order.deliveryStatus}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}