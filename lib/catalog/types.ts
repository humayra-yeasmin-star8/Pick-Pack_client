import type {
  HomepageCollection,
  HomepageProduct,
  HomepageStore,
} from "@/lib/homepage/types";

/** The catalog and homepage endpoints return the same product shape. */
export type CatalogProduct = HomepageProduct;
export type CatalogCollection = HomepageCollection;
export type PublicStore = HomepageStore;

export type CatalogPagination = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type ProductFilters = {
  q?: string;
  category?: string;
  storeId?: string;
  minPrice?: string;
  maxPrice?: string;
  inStock?: boolean;
  onSale?: boolean;
  /** Searches put the best match first when this is left out. */
  sortBy?: "createdAt" | "price" | "name" | "rating";
  sortOrder?: "asc" | "desc";
  page?: number;
  pageSize?: number;
};
