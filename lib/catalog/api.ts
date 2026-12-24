import { fetchFromServer } from "@/lib/fetch";
import type {
  CatalogCollection,
  CatalogPagination,
  CatalogProduct,
  ProductFilters,
  PublicStore,
} from "./types";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/$/, "");

export class CatalogApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type Envelope<T> = {
  data: T;
  meta?: { pagination?: CatalogPagination; search?: { exactMatch: boolean } };
  error?: { message?: string };
};

async function fetchCatalog<T>(path: string): Promise<Envelope<T>> {
  const response = await fetchFromServer(`${API_BASE_URL}/api/v1${path}`, { cache: "no-store" });
  const body = (await response.json().catch(() => null)) as Envelope<T> | null;
  if (!response.ok || !body) {
    throw new CatalogApiError(
      response.status,
      body?.error?.message ?? "Something went wrong. Please try again.",
    );
  }
  return body;
}

export async function fetchProducts(
  filters: ProductFilters = {},
): Promise<{
  products: CatalogProduct[];
  pagination?: CatalogPagination;
  /** False when a search only found similar products. */
  exactMatch: boolean;
}> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, String(value));
  }
  const { data, meta } = await fetchCatalog<CatalogProduct[]>(`/products?${params}`);
  return {
    products: data,
    pagination: meta?.pagination,
    exactMatch: meta?.search?.exactMatch ?? true,
  };
}

export async function fetchProduct(productId: string): Promise<CatalogProduct> {
  return (await fetchCatalog<CatalogProduct>(`/products/${encodeURIComponent(productId)}`)).data;
}

export async function fetchCollections(): Promise<CatalogCollection[]> {
  return (await fetchCatalog<CatalogCollection[]>("/homepage/collections")).data;
}

/** Approved stores, optionally matched by name or area. */
export async function fetchStores(search = ""): Promise<PublicStore[]> {
  const query = search ? `?q=${encodeURIComponent(search)}` : "";
  return (await fetchCatalog<PublicStore[]>(`/stores${query}`)).data;
}
