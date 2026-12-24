import type { IOrder } from "@/lib/store-manager/types";

const DEFAULT_API_URL = "http://localhost:5000";

function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL).replace(/\/$/, "");
}

interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
}

interface RecentOrder {
  orderId: string;
  orderNumber: string;
  date: string;
  total: number;
  status: string;
  paymentStatus?: string;
  itemsCount: number;
}

async function customerFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HTTP ${response.status}: ${text}`);
  }

  const result = (await response.json()) as { data?: T; success?: boolean };
  if (!result.success || !result.data) {
    throw new Error("API returned unsuccessful response");
  }
  return result.data;
}

/** Get order statistics for the current customer */
export async function getOrderStats(): Promise<OrderStats> {
  const data = await customerFetch<{
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
  }>("/api/v1/orders/stats");
  return data;
}

/** Get recent orders for the current customer */
export async function getRecentOrders(limit = 5): Promise<RecentOrder[]> {
  const data = await customerFetch<{ orders: RecentOrder[] }>(
    `/api/v1/orders?limit=${limit}&status=`,
  );
  return data.orders;
}
