"use client";

import * as React from "react";
import { PackageIcon } from "lucide-react";

import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { DataTable, type DataTableColumn } from "@/components/admin/data-table";
import {
  FilterSelect,
  ListToolbar,
  SearchInput,
} from "@/components/admin/list-toolbar";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { StatusBadge } from "@/components/admin/status-badge";
import { ProductImage } from "@/components/products/product-image";
import { useToast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin/api";
import {
  formatCurrency,
  formatDate,
  formatNumber,
} from "@/lib/admin/format";
import type { AdminProduct } from "@/lib/admin/types";
import { useAdminList, useDebouncedValue } from "@/lib/admin/use-admin-list";

const PRODUCT_STATUSES = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
] as const;

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  const { items, pagination, isLoading, error, setPage, refresh } =
    useAdminList<AdminProduct>(adminApi.listProducts, {
      q: debouncedSearch,
      status,
    });

  const toggleActive = async (product: AdminProduct) => {
    setPendingId(product.id);
    try {
      await adminApi.updateProductStatus(product.id, !product.isActive);
      showToast(
        `${product.name} is now ${product.isActive ? "inactive" : "active"}.`,
        "success",
      );
      refresh();
    } catch (cause) {
      showToast(
        cause instanceof Error
          ? cause.message
          : "Could not update the product.",
        "error",
      );
    } finally {
      setPendingId(null);
    }
  };

  const columns: Array<DataTableColumn<AdminProduct>> = [
    {
      key: "product",
      header: "Product",
      cell: (product) => (
        <div className="flex items-center gap-3">
          <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-green-soft text-brand-green">
            {product.imageUrl ? (
              <ProductImage src={product.imageUrl} alt="" fill sizes="40px" className="object-cover" />
            ) : (
              <PackageIcon className="size-4" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-brand-ink">
              {product.name}
            </p>
            <p className="truncate text-xs text-[#7a877e]">
              {product.description || product.id}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "store",
      header: "Store / Category",
      cell: (product) => (
        <div className="space-y-0.5 text-xs text-[#6b7a70]">
          <p className="truncate font-semibold text-brand-ink">{product.storeName ?? "Unknown store"}</p>
          <p className="truncate">{product.categoryName ?? "Uncategorized"}</p>
        </div>
      ),
    },
    {
      key: "price",
      header: "Price",
      cell: (product) => (
        <span className="font-bold whitespace-nowrap text-brand-ink">
          {formatCurrency(product.price)}
          <span className="ml-1 text-xs font-normal text-[#7a877e]">
            /{product.unit || "unit"}
          </span>
        </span>
      ),
    },
    {
      key: "stock",
      header: "Stock",
      cell: (product) => (
        <span className="text-sm whitespace-nowrap text-[#5b6b60]">
          {formatNumber(product.stockQuantity)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (product) => (
        <StatusBadge status={product.isActive ? "active" : "inactive"} />
      ),
    },
    {
      key: "created",
      header: "Added",
      cell: (product) => (
        <span className="text-xs whitespace-nowrap text-[#6b7a70]">
          {formatDate(product.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Management",
      className: "text-right",
      cell: (product) =>
        product.isActive ? (
          <ConfirmActionButton
            label="Deactivate"
            confirmLabel="Deactivate"
            tone="danger"
            disabled={pendingId === product.id}
            onConfirm={() => toggleActive(product)}
          />
        ) : (
          <ConfirmActionButton
            label="Activate"
            confirmLabel="Activate"
            tone="success"
            disabled={pendingId === product.id}
            onConfirm={() => toggleActive(product)}
          />
        ),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <PageHeader
        eyebrow="Admin"
        title="Products"
        description="Turn a product off to hide it from the shop, or back on to sell it again."
      />

      <ListToolbar>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search products by name or description…"
        />
        <FilterSelect
          label="Product status"
          value={status}
          onChange={setStatus}
          allLabel="All statuses"
          options={[...PRODUCT_STATUSES]}
        />
      </ListToolbar>

      <DataTable
        caption="Catalog products"
        columns={columns}
        rows={items}
        getRowKey={(product) => product.id}
        isLoading={isLoading}
        error={error}
        onRetry={refresh}
        emptyTitle="No products found"
        emptyDescription="Products appear here once stores add them to the catalog."
      />

      <Pagination
        pagination={pagination}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  );
}
