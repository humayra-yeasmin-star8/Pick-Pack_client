export type CartItem = {
  /** Stable line identifier (the product id). */
  id: string
  productId: string
  name: string
  storeId: string
  storeName: string
  imageUrl: string
  unit: string
  /** Quantity of units, always a positive integer. */
  quantity: number
  stockQuantity: number
  /** Unit price in BDT; display-only, the server remains authoritative. */
  unitPrice: number
  /** Price before discount; equals `unitPrice` when not on sale. */
  originalPrice: number
  lineTotal: number
  /** False when the product is no longer sold; it must be removed. */
  available: boolean
}

/** Cart as calculated by the server. */
export type Cart = {
  items: CartItem[]
  itemCount: number
  subtotal: number
  discountTotal: number
  total: number
}

export type CartStoreGroup = {
  storeId: string
  storeName: string
  items: CartItem[]
  itemCount: number
  subtotal: number
}
