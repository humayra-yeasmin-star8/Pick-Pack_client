import { fetchFromServer } from "@/lib/fetch";
import type {
  AccountStatus,
  AdminCategory,
  AdminOrder,
  AdminOrderDetail,
  AdminProduct,
  AdminProfile,
  AdminStore,
  AdminTransaction,
  AdminUser,
  ApiEnvelope,
  ApiErrorBody,
  DashboardSummary,
  PaginationMeta,
} from "./types";

const DEFAULT_API_URL = "http://localhost:5000";

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL).replace(/\/$/, "");
}

export class AdminApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.code = code;
  }
}

export type QueryValue = string | number | boolean | null | undefined;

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

export interface ApiResult<T> {
  data: T;
  pagination?: PaginationMeta;
}

async function adminFetch<T>(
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
    const error = (body as ApiErrorBody | null)?.error;
    throw new AdminApiError(
      response.status,
      error?.code ?? "REQUEST_FAILED",
      error?.message ?? `Request failed with status ${response.status}.`,
    );
  }

  const envelope = body as ApiEnvelope<T> | null;
  if (!envelope || envelope.success !== true) {
    throw new AdminApiError(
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

export const adminApi = {
  getDashboardSummary(): Promise<ApiResult<DashboardSummary>> {
    return adminFetch<DashboardSummary>("/api/v1/admin/dashboard/summary");
  },

  listUsers(params: ListParams = {}): Promise<ApiResult<AdminUser[]>> {
    return adminFetch<AdminUser[]>(`/api/v1/admin/users${buildQuery(params)}`);
  },

  updateUserStatus(
    userId: string,
    status: AccountStatus,
  ): Promise<ApiResult<AdminUser>> {
    return adminFetch<AdminUser>(
      `/api/v1/admin/users/${encodeURIComponent(userId)}/status`,
      { method: "PATCH", ...jsonBody({ status }) },
    );
  },

  updateUserRole(
    userId: string,
    role: "customer" | "store_manager",
  ): Promise<ApiResult<AdminUser>> {
    return adminFetch<AdminUser>(
      `/api/v1/admin/users/${encodeURIComponent(userId)}/role`,
      { method: "PATCH", ...jsonBody({ role }) },
    );
  },

  listCategories(): Promise<ApiResult<AdminCategory[]>> {
    return adminFetch<AdminCategory[]>("/api/v1/admin/categories");
  },

  createCategory(input: {
    name: string;
    description: string;
  }): Promise<ApiResult<AdminCategory>> {
    return adminFetch<AdminCategory>("/api/v1/admin/categories", {
      method: "POST",
      ...jsonBody(input),
    });
  },

  updateCategory(
    categoryId: string,
    input: Partial<Pick<AdminCategory, "name" | "description" | "isActive">>,
  ): Promise<ApiResult<AdminCategory>> {
    return adminFetch<AdminCategory>(
      `/api/v1/admin/categories/${encodeURIComponent(categoryId)}`,
      { method: "PATCH", ...jsonBody(input) },
    );
  },

  deleteCategory(categoryId: string): Promise<ApiResult<{ id: string }>> {
    return adminFetch<{ id: string }>(
      `/api/v1/admin/categories/${encodeURIComponent(categoryId)}`,
      { method: "DELETE" },
    );
  },

  listStores(params: ListParams = {}): Promise<ApiResult<AdminStore[]>> {
    return adminFetch<AdminStore[]>(`/api/v1/admin/stores${buildQuery(params)}`);
  },

  updateStoreStatus(
    storeId: string,
    status: string,
  ): Promise<ApiResult<AdminStore>> {
    return adminFetch<AdminStore>(
      `/api/v1/admin/stores/${encodeURIComponent(storeId)}/status`,
      { method: "PATCH", ...jsonBody({ status }) },
    );
  },

  listProducts(params: ListParams = {}): Promise<ApiResult<AdminProduct[]>> {
    return adminFetch<AdminProduct[]>(
      `/api/v1/admin/products${buildQuery(params)}`,
    );
  },

  updateProductStatus(
    productId: string,
    isActive: boolean,
  ): Promise<ApiResult<AdminProduct>> {
    return adminFetch<AdminProduct>(
      `/api/v1/admin/products/${encodeURIComponent(productId)}/status`,
      { method: "PATCH", ...jsonBody({ isActive }) },
    );
  },

  listOrders(params: ListParams = {}): Promise<ApiResult<AdminOrder[]>> {
    return adminFetch<AdminOrder[]>(`/api/v1/admin/orders${buildQuery(params)}`);
  },

  getOrder(orderId: string): Promise<ApiResult<AdminOrderDetail>> {
    return adminFetch<AdminOrderDetail>(
      `/api/v1/admin/orders/${encodeURIComponent(orderId)}`,
    );
  },

  listTransactions(
    params: ListParams = {},
  ): Promise<ApiResult<AdminTransaction[]>> {
    return adminFetch<AdminTransaction[]>(
      `/api/v1/admin/transactions${buildQuery(params)}`,
    );
  },

  getProfile(): Promise<ApiResult<AdminProfile>> {
    return adminFetch<AdminProfile>("/api/v1/admin/profile");
  },

  updateProfile(input: {
    name?: string;
    image?: string | null;
  }): Promise<ApiResult<AdminProfile>> {
    return adminFetch<AdminProfile>("/api/v1/admin/profile", {
      method: "PATCH",
      ...jsonBody(input),
    });
  },
};
