import type { StoreManagerOrder, StoreManagerProduct } from "./types";

export type SalesRange = "7d" | "30d" | "all";

export type SalesBucket = {
  key: string;
  label: string;
  hint: string;
  value: number;
  orders: number;
};

export type StockLevel = "out" | "low" | "healthy" | "inactive";

export const LOW_STOCK_THRESHOLD = 5;

export function getStockLevel(product: StoreManagerProduct): StockLevel {
  if (!product.isActive) return "inactive";
  if (product.stockQuantity <= 0) return "out";
  if (product.stockQuantity <= LOW_STOCK_THRESHOLD) return "low";
  return "healthy";
}

export function getStockLabel(level: StockLevel): string {
  switch (level) {
    case "out":
      return "Out of stock";
    case "low":
      return "Low stock";
    case "inactive":
      return "Inactive";
    default:
      return "In stock";
  }
}

export function isCancelledOrder(status: string): boolean {
  const normalized = status.trim().toLowerCase();
  return normalized === "cancelled" || normalized === "canceled";
}

export function getOrderDate(order: StoreManagerOrder): Date | null {
  const value = order.placedAt ?? order.createdAt;
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
}

const LONG_MONTH = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
});
const SHORT_DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});
const LONG_DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const SHORT_MONTH_YEAR = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "2-digit",
});

function emptyBucket(key: string, label: string, hint: string): SalesBucket {
  return { key, label, hint, value: 0, orders: 0 };
}

function addOrderToBucket(
  bucket: SalesBucket,
  order: StoreManagerOrder,
): void {
  bucket.value += Number.isFinite(order.finalTotal) ? Math.max(0, order.finalTotal) : 0;
  bucket.orders += 1;
}

/**
 * Builds chart buckets from real own-store orders only. Cancelled orders are
 * excluded to match `/dashboard/summary`'s `totalSales` definition.
 */
export function buildSalesBuckets(
  orders: readonly StoreManagerOrder[],
  range: SalesRange,
  now: Date = new Date(),
): { buckets: SalesBucket[]; salesTotal: number; orderCount: number } {
  const today = startOfDay(now);
  const buckets: SalesBucket[] = [];

  if (range === "7d" || range === "30d") {
    const days = range === "7d" ? 7 : 30;
    const bucketSize = range === "7d" ? 1 : 5;
    const start = new Date(today);
    start.setDate(start.getDate() - (days - 1));

    for (let offset = 0; offset < days; offset += bucketSize) {
      const bucketStart = new Date(start);
      bucketStart.setDate(start.getDate() + offset);
      const bucketEnd = new Date(bucketStart);
      bucketEnd.setDate(bucketStart.getDate() + bucketSize - 1);
      const key = dayKey(bucketStart);
      buckets.push(
        emptyBucket(
          key,
          SHORT_DATE.format(bucketStart),
          bucketSize === 1
            ? LONG_DATE.format(bucketStart)
            : `${SHORT_DATE.format(bucketStart)} – ${SHORT_DATE.format(bucketEnd)}`,
        ),
      );
    }

    const lastBucketStart = new Date(start);
    lastBucketStart.setDate(start.getDate() + days - bucketSize);
    const lastBucketEnd = new Date(lastBucketStart);
    lastBucketEnd.setDate(lastBucketStart.getDate() + bucketSize - 1);
    lastBucketEnd.setHours(23, 59, 59, 999);

    for (const order of orders) {
      if (isCancelledOrder(order.status)) continue;
      const date = getOrderDate(order);
      if (!date || date < start || date > lastBucketEnd) continue;
      const dayIndex = dayNumber(date) - dayNumber(start);
      const index = Math.min(
        buckets.length - 1,
        Math.max(0, Math.floor(dayIndex / bucketSize)),
      );
      addOrderToBucket(buckets[index], order);
    }
  } else {
    const byMonth = new Map<string, SalesBucket>();
    for (const order of orders) {
      if (isCancelledOrder(order.status)) continue;
      const date = getOrderDate(order);
      if (!date) continue;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const label = SHORT_MONTH_YEAR.format(date);
      const hint = LONG_MONTH.format(date);
      const bucket = byMonth.get(key) ?? emptyBucket(key, label, hint);
      addOrderToBucket(bucket, order);
      byMonth.set(key, bucket);
    }
    buckets.push(
      ...Array.from(byMonth.values()).sort((a, b) => a.key.localeCompare(b.key)),
    );
  }

  return {
    buckets,
    salesTotal: buckets.reduce((total, bucket) => total + bucket.value, 0),
    orderCount: buckets.reduce((total, bucket) => total + bucket.orders, 0),
  };
}

export function orderStatusLabel(status: string, deliveryStatus?: string | null): string {
  const normalized = status.trim().toLowerCase();
  if (normalized === "delivery_ongoing" || normalized === "out_for_delivery") {
    return "Out for Delivery";
  }
  if (normalized === "ready_for_delivery") return "Ready for Delivery";
  if (normalized === "cancelled" || normalized === "canceled") return "Cancelled";
  if (normalized === "completed") return "Completed";
  if (normalized === "packing" && deliveryStatus) return "Packing";
  return status
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function formatStockQuantity(
  quantity: number,
  unit: string | null | undefined,
): string {
  const cleanUnit = unit?.trim();
  if (!cleanUnit) return String(quantity);
  return `${quantity} ${cleanUnit}`;
}

