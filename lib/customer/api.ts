import type { PaginationMeta } from "@/lib/admin/types"
import type {
  AssistantReply,
  CustomerOrder,
  CustomerProfile,
  DeliveryAddress,
  OrderPage,
  OrderPricing,
  OrderStats,
} from "@/lib/customer/types"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/$/, "")

export class CustomerApiError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.code = code
  }
}

type Envelope<T> = {
  data?: T
  meta?: { pagination?: PaginationMeta }
  error?: { code?: string; message?: string }
}

async function request<T>(
  path: string,
  method: "GET" | "POST" | "PATCH" = "GET",
  body?: unknown
): Promise<{ data: T; pagination?: PaginationMeta }> {
  const response = await fetch(`${API_BASE_URL}/api/v1${path}`, {
    method,
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new CustomerApiError(
      "NETWORK",
      "Could not reach the server. Please try again."
    )
  })
  const result = (await response.json().catch(() => null)) as Envelope<T> | null

  if (!response.ok || result?.data === undefined) {
    throw new CustomerApiError(
      result?.error?.code ?? "REQUEST_FAILED",
      result?.error?.message ?? "Something went wrong. Please try again."
    )
  }
  return { data: result.data, pagination: result.meta?.pagination }
}

const orderPath = (orderId: string) => `/orders/${encodeURIComponent(orderId)}`

export const customerApi = {
  previewCheckout: async () =>
    (await request<{ pricing: OrderPricing }>("/checkout/preview", "POST")).data
      .pricing,

  placeOrder: async (input: {
    deliveryAddress: DeliveryAddress
    customerNote: string
    idempotencyKey: string
    expectedTotal: number
    paymentMethod: "cod" | "sslcommerz"
  }) =>
    (await request<CustomerOrder>("/checkout/place-order", "POST", input)).data,

  /** Opens a payment and gives the SSLCommerz page to go to. */
  startPayment: async (orderId: string) =>
    (
      await request<{ redirectUrl: string }>(
        "/payments/sslcommerz/initiate",
        "POST",
        { orderId }
      )
    ).data.redirectUrl,

  /** The last message must be the customer's question. */
  askAssistant: async (
    messages: { role: "user" | "assistant"; text: string }[]
  ) => (await request<AssistantReply>("/ai/chat", "POST", { messages })).data,

  listOrders: async (
    params: { page?: number; pageSize?: number; status?: string } = {}
  ): Promise<OrderPage> => {
    const query = new URLSearchParams()
    for (const [key, value] of Object.entries(params)) {
      if (value) query.set(key, String(value))
    }
    const { data, pagination } = await request<CustomerOrder[]>(
      `/orders?${query}`
    )
    return { orders: data, pagination }
  },

  getOrder: async (orderId: string) =>
    (await request<CustomerOrder>(orderPath(orderId))).data,

  getStats: async () => (await request<OrderStats>("/orders/stats")).data,

  getProfile: async () => (await request<CustomerProfile>("/users/me")).data,

  updateProfile: async (input: {
    name?: string
    phone?: string
    deliveryAddress?: DeliveryAddress | null
  }) => (await request<CustomerProfile>("/users/me", "PATCH", input)).data,
}
