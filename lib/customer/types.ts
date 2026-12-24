import type { HomepageProduct } from "@/lib/homepage/types"
import type { PaginationMeta } from "@/lib/admin/types"

export type DeliveryAddress = {
  fullName: string
  phone: string
  addressLine: string
  area: string
  city: string
  postalCode: string
}

export type OrderPricing = {
  subtotal: number
  discountTotal: number
  deliveryCharge: number
  finalTotal: number
}

export type CustomerOrder = {
  id: string
  orderNumber: string
  storeId: string
  storeName: string
  status: string
  paymentMethod: string
  paymentStatus: string
  items: Array<{
    productId: string
    name: string
    imageUrl: string
    unit: string
    unitPrice: number
    quantity: number
    lineTotal: number
  }>
  itemCount: number
  pricing: OrderPricing
  deliveryAddress: Partial<DeliveryAddress> | null
  customerNote: string
  statusHistory: Array<{ status: string; at: string | null }>
  placedAt: string | null
}

export type OrderPage = {
  orders: CustomerOrder[]
  pagination?: PaginationMeta
}

export type OrderStats = {
  totalOrders: number
  pendingOrders: number
  activeOrders: number
  completedOrders: number
  cancelledOrders: number
  /** Paid orders only. */
  totalSpent: number
  /** The last six months, oldest first. Only paid orders count. */
  monthly: Array<{
    month: string
    label: string
    orders: number
    spent: number
  }>
}

export type CustomerProfile = {
  id: string
  name: string
  email: string
  phone: string
  deliveryAddress: DeliveryAddress | null
  createdAt: string | null
}

export type AssistantReply = {
  reply: string
  products: HomepageProduct[]
}
