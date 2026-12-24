import { getApiBaseUrl } from "@/lib/api-url"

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

export async function fetchActiveDiscounts(
  signal?: AbortSignal
): Promise<SaleMessage[]> {
  const response = await fetch(`${getApiBaseUrl()}/api/v1/discounts/active`, {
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
