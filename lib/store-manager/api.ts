import { fetchFromServer } from "@/lib/fetch";
import type { ApiResult, PaginationMeta, StoreManagerOrder } from "./types";

const DEFAULT_API_URL = "http://localhost:5000";

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL).replace(/\/$/, "");
}

export class StoreManagerApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "StoreManagerApiError";
    this.status = status;
    this.code = code;
  }
}

type QueryValue = string | number | boolean | null | undefined;

export function buildQuery(
  params: Record<string, QueryValue> = {},
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

export interface ListParams extends Record<string, QueryValue> {
  page?: number;
  pageSize?: number;
}

async function storeManagerFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResult<T>> {
  const response = await fetchFromServer(`${getApiBaseUrl()}${path}`, {
    credentials: "include",
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  const text = await response.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
  }

  if (!response.ok) {
    const error = (body as { error?: { code?: string; message?: string } } | null)
      ?.error;
    throw new StoreManagerApiError(
      response.status,
      error?.code ?? "REQUEST_FAILED",
      error?.message ?? `Request failed with status ${response.status}.`,
    );
  }

  const envelope = body as ApiEnvelope<T> | null;
  if (!envelope || envelope.success !== true) {
    throw new StoreManagerApiError(
      response.status,
      "INVALID_RESPONSE",
      "The server returned an unexpected response.",
    );
  }

  return { data: envelope.data, pagination: envelope.meta?.pagination };
}

function jsonBody(value: unknown): RequestInit {
  return { body: JSON.stringify(value) };
}

export interface StoreManagerSummary {
  store: {
    id: string;
    name: string;
    status: string;
  } | null;
  totals: {
    totalProducts: number;
    availableProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    totalSales: number;
  };
}

export interface StoreManagerProduct {
  id: string;
  name: string;
  description: string;
  storeId: string;
  storeName: string;
  categoryId: string;
  categoryName: string | null;
  price: number;
  discountedPrice: number | null;
  stockQuantity: number;
  unit: string;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ProductCategory {
  id: string;
  name: string;
}

export interface ProductInput {
  name: string;
  description: string;
  categoryId: string;
  price: number;
  discountedPrice: number | null;
  unit: string;
  stockQuantity: number;
  imageUrl: string | null;
  isActive: boolean;
}

export interface StoreManagerProfile {
  id: string;
  name: string;
  email: string;
  store?: { id: string; name: string; status: string } | null;
  image?: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface StoreRegistrationInput {
  storeName: string;
  description?: string;
  phone: string;
  email?: string;
  address: { addressLine: string; area?: string; city: string };
}

export const storeManagerApi = {
  createStore(
    input: StoreRegistrationInput,
  ): Promise<ApiResult<{ id: string; name: string; status: string }>> {
    return storeManagerFetch("/api/v1/stores/registrations", {
      method: "POST",
      ...jsonBody(input),
    });
  },

  getDashboardSummary(): Promise<ApiResult<StoreManagerSummary>> {
    return storeManagerFetch<StoreManagerSummary>("/api/v1/store-manager/dashboard/summary");
  },

  listProducts(params: ListParams = {}): Promise<ApiResult<StoreManagerProduct[]>> {
    return storeManagerFetch<StoreManagerProduct[]>(
      `/api/v1/store-manager/products${buildQuery(params)}`,
    );
  },

  listCategories(): Promise<ApiResult<ProductCategory[]>> {
    return storeManagerFetch<ProductCategory[]>("/api/v1/categories");
  },

  /** Saves a photo and resolves to its address. */
  async uploadImage(dataUrl: string): Promise<string> {
    const { data } = await storeManagerFetch<{ url: string }>("/api/v1/uploads/images", {
      method: "POST",
      ...jsonBody({ dataUrl }),
    });
    return data.url;
  },

  createProduct(input: ProductInput): Promise<ApiResult<StoreManagerProduct>> {
    return storeManagerFetch<StoreManagerProduct>(
      `/api/v1/store-manager/products`,
      { method: "POST", ...jsonBody(input) },
    );
  },

  updateProduct(
    productId: string,
    input: Partial<ProductInput>,
  ): Promise<ApiResult<StoreManagerProduct>> {
    return storeManagerFetch<StoreManagerProduct>(
      `/api/v1/store-manager/products/${encodeURIComponent(productId)}`,
      { method: "PATCH", ...jsonBody(input) },
    );
  },

  deleteProduct(productId: string): Promise<ApiResult<StoreManagerProduct>> {
    return storeManagerFetch<StoreManagerProduct>(
      `/api/v1/store-manager/products/${encodeURIComponent(productId)}`,
      { method: "DELETE" },
    );
  },

  listOrders(params: ListParams = {}): Promise<ApiResult<StoreManagerOrder[]>> {
    return storeManagerFetch<StoreManagerOrder[]>(
      `/api/v1/store-manager/orders${buildQuery(params)}`,
    );
  },

  getOrder(orderId: string): Promise<ApiResult<StoreManagerOrder>> {
    return storeManagerFetch<StoreManagerOrder>(
      `/api/v1/store-manager/orders/${encodeURIComponent(orderId)}`,
    );
  },

  updateOrderStatus(
    orderId: string,
    status: string,
  ): Promise<ApiResult<StoreManagerOrder>> {
    return storeManagerFetch<StoreManagerOrder>(
      `/api/v1/store-manager/orders/${encodeURIComponent(orderId)}/status`,
      { method: "PATCH", ...jsonBody({ status }) },
    );
  },

  getProfile(): Promise<ApiResult<StoreManagerProfile>> {
    return storeManagerFetch<StoreManagerProfile>("/api/v1/store-manager/profile");
  },

  updateProfile(input: {
    name?: string;
    image?: string | null;
  }): Promise<ApiResult<StoreManagerProfile>> {
    return storeManagerFetch<StoreManagerProfile>("/api/v1/store-manager/profile", {
      method: "PATCH",
      ...jsonBody(input),
    });
  },
};

interface ApiEnvelope<T> {
  success: true;
  data: T;
  meta?: {
    pagination?: PaginationMeta;
    requestId?: string;
    timestamp?: string;
  };
}