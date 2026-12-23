export type SaleMessage = {
  id: string
  product: string
  offer: string
}

type DiscountApiItem = {
  id?: string | number
  _id?: string | number
  product?: unknown
  offer?: unknown
}

type DiscountsApiResponse = {
  data?: unknown
}

const DEFAULT_API_URL = "http://localhost:5000"

export async function fetchActiveDiscounts(
  signal?: AbortSignal
): Promise<SaleMessage[]> {
  const apiBaseUrl = (
    process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL
  ).replace(/\/$/, "")

  const response = await fetch(`${apiBaseUrl}/api/v1/discounts/active`, {
    signal,
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error(`Failed to load active discounts (${response.status})`)
  }

  const result = (await response.json()) as DiscountsApiResponse

  if (!Array.isArray(result.data)) {
    return []
  }

  return result.data.flatMap((item, index): SaleMessage[] => {
    if (!item || typeof item !== "object") {
      return []
    }

    const discount = item as DiscountApiItem
    const product =
      typeof discount.product === "string" ? discount.product.trim() : ""
    const offer =
      typeof discount.offer === "string" ? discount.offer.trim() : ""

    if (!product || !offer) {
      return []
    }

    const rawId = discount.id ?? discount._id ?? `${product}-${index}`

    return [{ id: String(rawId), product, offer }]
  })
}
