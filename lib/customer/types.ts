export interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
}

export interface RecentOrder {
  orderId: string;
  orderNumber: string;
  date: string;
  total: number;
  status: string;
  paymentStatus?: string;
  itemsCount: number;
}

export interface CustomerOverviewData {
  stats: OrderStats;
  recentOrders: RecentOrder[];
}
