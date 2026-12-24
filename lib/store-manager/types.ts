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

export interface StoreManagerOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string | null;
  storeId: string;
  status: string;
  deliveryStatus: string | null;
  paymentStatus: string;
  paymentMethod: string;
  finalTotal: number;
  currency: string;
  itemCount: number;
  placedAt: string | null;
  createdAt: string | null;
  /** Statuses the server allows next, in order. */
  nextStatuses: string[];
  items: Array<{ name: string; unit: string; quantity: number; lineTotal: number }>;
  deliveryAddress: Record<string, unknown> | null;
  customerNote: string;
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

export interface ListParams {
  page?: number;
  pageSize?: number;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResult<T> {
  data: T;
  pagination?: PaginationMeta;
}