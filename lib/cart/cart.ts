import type { CartItem, CartStoreGroup } from "@/lib/cart/types"

function normalizeQuantity(quantity: number): number {
  return Number.isFinite(quantity) ? Math.max(0, Math.trunc(quantity)) : 0
}

function normalizePrice(price: number): number {
  return Number.isFinite(price) ? Math.max(0, price) : 0
}

export function getCartItemCount(items: readonly CartItem[]): number {
  return items.reduce(
    (total, item) => total + normalizeQuantity(item.quantity),
    0
  )
}

/**
 * Groups cart lines by store while preserving first-seen order.
 *
 * Presentational helper for the cart drawer. The approved MVP rule remains
 * one store per cart/order (BR-001); grouping keeps the UI ready if separate
 * store carts are shown together in a future iteration.
 */
export function groupCartItemsByStore(
  items: readonly CartItem[]
): CartStoreGroup[] {
  const groups = new Map<string, CartStoreGroup>()

  for (const item of items) {
    const quantity = normalizeQuantity(item.quantity)

    if (quantity <= 0) {
      continue
    }

    const unitPrice = normalizePrice(item.unitPrice)
    const existing = groups.get(item.storeId)

    if (existing) {
      existing.items.push({ ...item, quantity, unitPrice })
      existing.itemCount += quantity
      existing.subtotal += unitPrice * quantity
      continue
    }

    groups.set(item.storeId, {
      storeId: item.storeId,
      storeName: item.storeName,
      items: [{ ...item, quantity, unitPrice }],
      itemCount: quantity,
      subtotal: unitPrice * quantity,
    })
  }

  return [...groups.values()]
}

export function formatBdt(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(safeAmount)
}
