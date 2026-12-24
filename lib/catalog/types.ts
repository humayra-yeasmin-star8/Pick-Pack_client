import type { HomepageCollection, HomepageProduct } from "@/lib/homepage/types";

/** The catalog and homepage endpoints return the same product shape. */
export type CatalogProduct = HomepageProduct;
export type CatalogCollection = HomepageCollection;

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
  minPrice?: string;
  maxPrice?: string;
  inStock?: boolean;
  onSale?: boolean;
  sortBy?: "createdAt" | "price" | "name";
  sortOrder?: "asc" | "desc";
  page?: number;
  pageSize?: number;
};
