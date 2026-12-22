export type CartItem = {
  /** Stable line identifier (product id or cart item id). */
  id: string
  productId: string
  name: string
  storeId: string
  storeName: string
  /** Quantity of units, always a positive integer. */
  quantity: number
  /** Unit price in BDT; display-only, the server remains authoritative. */
  unitPrice: number
}

export type CartStoreGroup = {
  storeId: string
  storeName: string
  items: CartItem[]
  itemCount: number
  subtotal: number
}
