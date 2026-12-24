"use client";

import { Suspense, useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Edit3Icon,
  EyeIcon,
  PackageIcon,
  Trash2Icon,
} from "lucide-react";

import { StockStatusBadge } from "@/components/store-manager/dashboard/shared";
import { formatCurrency } from "@/lib/admin/format";
import { LOW_STOCK_THRESHOLD } from "@/lib/store-manager/dashboard-data";
import { useStoreManager } from "@/lib/store-manager/useStoreManager";
import type { StoreManagerProduct } from "@/lib/store-manager/api";

type ProductForm = {
  name: string;
  description: string;
  categoryId: string;
  price: number;
  discountedPrice: number | null;
  unit: string;
  stockQuantity: number;
  imageUrl: string | null;
  isActive: boolean;
};

type Mode = "list" | "create" | "edit" | "view";

const initialForm: ProductForm = {
  name: "",
  description: "",
  categoryId: "",
  price: 0,
  discountedPrice: null,
  unit: "kg",
  stockQuantity: 0,
  imageUrl: null,
  isActive: true,
};

function productToForm(product: StoreManagerProduct): ProductForm {
  return {
    name: product.name,
    description: product.description,
    categoryId: product.categoryId,
    price: product.price,
    discountedPrice: product.discountedPrice,
    unit: product.unit,
    stockQuantity: product.stockQuantity,
    imageUrl: product.imageUrl,
    isActive: product.isActive,
  };
}

function ProductsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const newParam = searchParams.get("new") === "1";
  const editParam = searchParams.get("edit");
  const viewParam = searchParams.get("view");
  const lowStockOnly = searchParams.get("stock") === "low";

  const {
    listProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useStoreManager();

  const [products, setProducts] = useState<StoreManagerProduct[]>([]);
  const [form, setForm] = useState<ProductForm>(initialForm);

  const [mode, setMode] = useState<Mode>(() =>
    newParam && !editParam && !viewParam ? "create" : "list",
  );
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [viewingProduct, setViewingProduct] = useState<StoreManagerProduct | null>(
    null,
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    listProducts({ page: 1, pageSize: 100 })
      .then((result) => {
        if (!active) return;
        setProducts(result.data);
        setError("");

        const requestedEdit = editParam
          ? result.data.find((product) => product.id === editParam)
          : undefined;
        if (requestedEdit) {
          setForm(productToForm(requestedEdit));
          setEditingProduct(requestedEdit.id);
          setMode("edit");
          return;
        }

        const requestedView = viewParam
          ? result.data.find((product) => product.id === viewParam)
          : undefined;
        if (requestedView) {
          setViewingProduct(requestedView);
          setMode("view");
        }
      })
      .catch((err) => {
        if (!active) return;
        console.error("Load products error:", err);
        setError(err instanceof Error ? err.message : "Failed to load products.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [listProducts, editParam, viewParam, reloadToken]);

  const onChange = (
    field: keyof ProductForm,
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const value = e.target.value;

    setForm((previous) => ({
      ...previous,
      [field]:
        field === "price" || field === "stockQuantity"
          ? Number(value)
          : field === "discountedPrice"
            ? value === ""
              ? null
              : Number(value)
            : field === "imageUrl"
              ? value || null
              : value,
    }));
  };

  const handleCreateClick = () => {
    setForm(initialForm);
    setEditingProduct(null);
    setViewingProduct(null);
    setError("");
    setMode("create");
  };

  const handleEdit = (product: StoreManagerProduct) => {
    setForm(productToForm(product));
    setEditingProduct(product.id);
    setViewingProduct(null);
    setError("");
    setMode("edit");
  };

  const handleView = (product: StoreManagerProduct) => {
    setViewingProduct(product);
    setEditingProduct(null);
    setError("");
    setMode("view");
  };

  const handleCancel = () => {
    setMode("list");
    setEditingProduct(null);
    setViewingProduct(null);
    setForm(initialForm);
    setError("");
    if (searchParams.toString()) {
      router.replace("/store-manager/products");
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        categoryId: form.categoryId,
        price: form.price,
        discountedPrice: form.discountedPrice,
        unit: form.unit,
        stockQuantity: form.stockQuantity,
        imageUrl: form.imageUrl,
      };

      if (mode === "create") {
        await createProduct(productData);
      } else if (mode === "edit" && editingProduct) {
        await updateProduct(editingProduct, {
          ...productData,
          isActive: form.isActive,
        });
      }

      handleCancel();
      setReloadToken((token) => token + 1);
    } catch (err) {
      console.error("Save product error:", err);
      setError(err instanceof Error ? err.message : "Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      await deleteProduct(id);

      setProducts((previous) =>
        previous.filter((product) => product.id !== id),
      );
    } catch (err) {
      console.error("Delete product error:", err);
      setError(err instanceof Error ? err.message : "Failed to delete product.");
    } finally {
      setDeletingId(null);
    }
  };

  const visibleProducts = lowStockOnly
    ? products.filter((product) => product.stockQuantity <= LOW_STOCK_THRESHOLD)
    : products;

  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">
          Products <PackageIcon className="ml-2 inline h-5 w-5" />
        </h1>

        {mode === "list" && (
          <button
            type="button"
            onClick={handleCreateClick}
            className="rounded bg-primary-600 px-4 py-2 text-white hover:bg-primary-700"
          >
            Add Product
          </button>
        )}
      </div>

      {lowStockOnly && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f2dda6] bg-brand-yellow-soft/50 px-4 py-3 text-xs">
          <p className="font-bold text-[#92400e]">
            Inventory watch · showing {visibleProducts.length} product
            {visibleProducts.length === 1 ? "" : "s"} with{" "}
            {LOW_STOCK_THRESHOLD} units or fewer
          </p>
          <Link
            href="/store-manager/products"
            className="font-bold text-brand-green-dark underline underline-offset-2"
          >
            Show all products
          </Link>
        </div>
      )}

      {error && (
        <p className="rounded bg-red-50 p-3 text-sm text-red-600">{error}</p>
      )}

      {mode === "view" && viewingProduct ? (
        <div className="rounded-xl border border-console-line bg-white p-6 shadow">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-console-line bg-console-soft">
                {viewingProduct.imageUrl ? (
                  <Image
                    src={viewingProduct.imageUrl}
                    alt={viewingProduct.name}
                    width={64}
                    height={64}
                    unoptimized
                    className="size-full object-cover"
                  />
                ) : (
                  <PackageIcon
                    aria-hidden="true"
                    className="size-6 text-console-muted"
                  />
                )}
              </span>
              <div>
                <h2 className="text-xl font-semibold text-brand-ink">
                  {viewingProduct.name}
                </h2>
                <p className="mt-1 text-sm text-console-muted">
                  {viewingProduct.categoryName ?? "Uncategorized"}
                </p>
              </div>
            </div>
            <StockStatusBadge product={viewingProduct} />
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-console-line pt-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-bold text-console-muted uppercase">Price</dt>
              <dd className="mt-1 font-bold text-brand-ink">
                {formatCurrency(viewingProduct.price)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-console-muted uppercase">
                Discounted price
              </dt>
              <dd className="mt-1 font-bold text-brand-ink">
                {viewingProduct.discountedPrice !== null
                  ? formatCurrency(viewingProduct.discountedPrice)
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-console-muted uppercase">
                Stock available
              </dt>
              <dd className="mt-1 font-bold text-brand-ink">
                {viewingProduct.stockQuantity} {viewingProduct.unit || "units"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-console-muted uppercase">
                Visibility
              </dt>
              <dd className="mt-1 font-bold text-brand-ink">
                {viewingProduct.isActive ? "Active" : "Inactive"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-bold text-console-muted uppercase">
                Description
              </dt>
              <dd className="mt-1 text-console-muted">
                {viewingProduct.description || "No description provided."}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => handleEdit(viewingProduct)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded bg-primary-600 px-4 py-2 text-white hover:bg-primary-700"
            >
              <Edit3Icon className="h-4 w-4" />
              Edit product
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="flex-1 rounded bg-slate-200 px-4 py-2 text-slate-700 hover:bg-slate-300"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}

      {(mode === "create" || mode === "edit") && (
        <div className="rounded bg-white p-6 shadow">
          <h2 className="mb-4 text-xl font-semibold">
            {mode === "create" ? "Add Product" : "Edit Product"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => onChange("name", e)}
                required
                className="w-full rounded border px-3 py-2 text-slate-900"
              />
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => onChange("description", e)}
                rows={3}
                className="w-full rounded border px-3 py-2 text-slate-900"
              />
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">Category ID</label>
              <input
                type="text"
                value={form.categoryId}
                onChange={(e) => onChange("categoryId", e)}
                required
                placeholder="Enter category ID"
                className="w-full rounded border px-3 py-2 text-slate-900"
              />
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">Price</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => onChange("price", e)}
                required
                className="w-full rounded border px-3 py-2 text-slate-900"
              />
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">
                Discounted Price
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.discountedPrice ?? ""}
                onChange={(e) => onChange("discountedPrice", e)}
                className="w-full rounded border px-3 py-2 text-slate-900"
              />
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">Unit</label>
              <select
                value={form.unit}
                onChange={(e) => onChange("unit", e)}
                className="w-full rounded border px-3 py-2 text-slate-900"
              >
                <option value="kg">kg</option>
                <option value="pcs">pcs</option>
                <option value="liters">liters</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">
                Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.stockQuantity}
                onChange={(e) => onChange("stockQuantity", e)}
                required
                className="w-full rounded border px-3 py-2 text-slate-900"
              />
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">Image URL</label>
              <input
                type="url"
                value={form.imageUrl ?? ""}
                onChange={(e) => onChange("imageUrl", e)}
                placeholder="Optional image URL"
                className="w-full rounded border px-3 py-2 text-slate-900"
              />
            </div>

            <div className="mb-6 flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={form.isActive}
                onChange={(e) =>
                  setForm((previous) => ({
                    ...previous,
                    isActive: e.target.checked,
                  }))
                }
              />
              <label htmlFor="isActive" className="text-sm">
                Active product
              </label>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded bg-primary-600 px-4 py-2 text-white hover:bg-primary-700 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : mode === "create"
                    ? "Add Product"
                    : "Update Product"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="flex-1 rounded bg-slate-200 px-4 py-2 text-slate-700 hover:bg-slate-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded bg-white shadow">
        {loading ? (
          <p className="p-6 text-center text-slate-500">Loading products...</p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {visibleProducts.map((product) => (
              <li key={product.id} className="flex items-center gap-3 p-4">
                <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded bg-console-soft">
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      width={48}
                      height={48}
                      unoptimized
                      className="h-12 w-12 rounded object-cover"
                    />
                  ) : (
                    <PackageIcon
                      aria-hidden="true"
                      className="size-5 text-console-muted"
                    />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-slate-900">
                    {product.name}
                  </div>
                  <div className="text-sm text-slate-500">
                    Category: {product.categoryName || "—"} · Stock:{" "}
                    {product.stockQuantity}
                  </div>
                  <div className="text-sm text-slate-600">
                    Price: {formatCurrency(product.price)}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <div className="hidden sm:block">
                    <StockStatusBadge product={product} />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleView(product)}
                    title="View"
                    aria-label={`View ${product.name}`}
                    className="text-console-muted hover:text-brand-green-dark"
                  >
                    <EyeIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(product)}
                    title="Edit"
                    aria-label={`Edit ${product.name}`}
                    className="text-primary-600 hover:text-primary-800"
                  >
                    <Edit3Icon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(product.id)}
                    disabled={deletingId === product.id}
                    title="Delete"
                    aria-label={`Delete ${product.name}`}
                    className="text-red-600 hover:text-red-800 disabled:opacity-50"
                  >
                    <Trash2Icon className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}

            {visibleProducts.length === 0 && (
              <li className="p-6 text-center text-slate-500">
                {lowStockOnly
                  ? "No low-stock products found."
                  : "No products found."}
              </li>
            )}
          </ul>
        )}
      </div>
    </section>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <p className="mx-auto max-w-4xl p-6 text-center text-slate-500">
          Loading products...
        </p>
      }
    >
      <ProductsPageContent />
    </Suspense>
  );
}
