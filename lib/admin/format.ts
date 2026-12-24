export function formatCurrency(
  amount: number,
  currency = "BDT",
): string {
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/** Matches ORDER_STATUSES in api/src/modules/orders/orders.status.ts. */
export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "packing",
  "ready_for_delivery",
  "delivery_ongoing",
  "delivered",
  "cancelled",
] as const;

const LABEL_OVERRIDES: Record<string, string> = {
  store_manager: "Store Manager",
  pending_approval: "Pending approval",
  ready_for_delivery: "Ready for delivery",
  delivery_ongoing: "Out for delivery",
  cod: "Cash on delivery",
  COD: "Cash on delivery",
  cod_pending: "Unpaid",
  sslcommerz: "SSLCommerz",
  UNPAID: "Unpaid",
  PAID: "Paid",
  PENDING: "Pending",
  INITIATED: "Initiated",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
  REFUNDED: "Refunded",
};

export function humanize(value: string | null | undefined): string {
  if (!value) return "—";
  const override = LABEL_OVERRIDES[value];
  if (override) return override;
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export type Tone = "success" | "danger" | "warning" | "info" | "neutral";

const STATUS_TONE: Record<string, Tone> = {
  active: "success",
  approved: "success",
  delivered: "success",
  completed: "success",
  paid: "success",
  valid: "success",
  verified: "success",
  blocked: "danger",
  rejected: "danger",
  failed: "danger",
  cancelled: "danger",
  canceled: "danger",
  expired: "danger",
  refunded: "warning",
  inactive: "danger",
  pending: "warning",
  unpaid: "warning",
  cod_pending: "warning",
  in_progress: "info",
  pending_approval: "warning",
  initiated: "warning",
  processing: "warning",
  packing: "warning",
  ready_for_delivery: "info",
  delivery_ongoing: "info",
  confirmed: "info",
};

export function statusTone(status: string | null | undefined): Tone {
  if (!status) return "neutral";
  return STATUS_TONE[status.trim().toLowerCase()] ?? "neutral";
}

export function initials(name: string, fallback = "?"): string {
  const source = name.trim() || fallback;
  const parts = source.split(/\s+/).slice(0, 2);
  return parts.map((part) => part.charAt(0)).join("").toUpperCase() || "?";
}
