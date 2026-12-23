"use client";

import { useEffect, useState } from "react";
import { useStoreManager } from "@/lib/store-manager/useStoreManager";
import {
  LayoutDashboardIcon,
  PackageIcon,
  ShoppingCartIcon,
  UserCogIcon,
} from "lucide-react";

export default function DashboardPage() {
  const {
    getDashboardSummary,
    listProducts,
  } = useStoreManager();

  const [summary, setSummary] = useState<{
    totalProducts: number;
    availableProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    totalSales: number;
  } | null>(null);

  const [products, setProducts] = useState<{
    id: string;
    name: string;
    price: number;
    stockQuantity: number;
    imageUrl: string | null;
  }[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await getDashboardSummary();
        setSummary(data.totals);
      } catch (err) {
        console.error("Dashboard summary error:", err);
      }

      try {
        const { data } = await listProducts({ page: 1, pageSize: 10 });
        setProducts(data);
      } catch (err) {
        console.error("Products list error:", err);
      }
    }
    load();
  }, [getDashboardSummary, listProducts]);

  return (
    <section className="prose max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">
        Dashboard <LayoutDashboardIcon className="inline ml-2 h-4 w-4" />
      </h1>

      {summary && (
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="p-4 rounded bg-slate-50">
            <div className="text-3xl font-bold">{summary.totalProducts}</div>
            <div className="text-sm text-slate-500">Total Products</div>
          </div>
          <div className="p-4 rounded bg-slate-50">
            <div className="text-3xl font-bold">{summary.availableProducts}</div>
            <div className="text-sm text-slate-500">Available</div>
          </div>
          <div className="p-4 rounded bg-slate-50">
            <div className="text-3xl font-bold">{summary.lowStockProducts}</div>
            <div className="text-sm text-slate-500">Low Stock</div>
          </div>
          <div className="p-4 rounded bg-slate-50">
            <div className="text-3xl font-bold">{summary.outOfStockProducts}</div>
            <div className="text-sm text-slate-500">Out of Stock</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="p-4 rounded bg-slate-50">
          <div className="text-3xl font-bold">{summary?.totalOrders || 0}</div>
          <div className="text-sm text-slate-500">Total Orders</div>
        </div>
        <div className="p-4 rounded bg-slate-50">
          <div className="text-3xl font-bold">{summary?.pendingOrders || 0}</div>
          <div className="text-sm text-slate-500">Pending</div>
        </div>
        <div className="p-4 rounded bg-slate-50">
          <div className="text-3xl font-bold">{summary?.completedOrders || 0}</div>
          <div className="text-sm text-slate-500">Completed</div>
        </div>
        <div className="p-4 rounded bg-slate-50">
          <div className="text-3xl font-bold">{summary?.totalSales || 0}</div>
          <div className="text-sm text-slate-500">Total Sales</div>
        </div>
      </div>

      <h2 className="text-font-bold mb-4">Products</h2>
      <ul className="space-y-2">
        {products.map((p) => (
          <li key={p.id} className="flex items-center gap-3">
            <img
              src={p.imageUrl || "/placeholder.svg"}
              alt={p.name}
              className="h-8 w-8 object-cover rounded"
            />
            <div>
              <div className="font-medium">{p.name}</div>
              <div className="text-sm text-slate-500">Stock: {p.stockQuantity}</div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}