
"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useStoreManager } from "@/lib/store-manager/useStoreManager";
import type { StoreManagerProduct } from "@/lib/store-manager/api";
import {
  PackageIcon,
  Trash2Icon,
  Edit3Icon,
} from "lucide-react";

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

export default function ProductsPage() {
  const {
    listProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useStoreManager();

  const [products, setProducts] = useState<StoreManagerProduct[]>([]);
  const [form, setForm] = useState<ProductForm>(initialForm);

  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editingProduct, setEditingProduct] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Load products
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await listProducts({
        page: 1,
        pageSize: 10,
      });

      setProducts(result.data);
    } catch (err) {
      console.error("Load products error:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  // Handle form inputs
  const onChange = (
    field: keyof ProductForm,
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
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

  // Open create form
  const handleCreateClick = () => {
    setForm(initialForm);
    setEditingProduct(null);
    setError("");
    setMode("create");
  };

  // Open edit form
  const handleEdit = (product: StoreManagerProduct) => {
    setForm({
      name: product.name,
      description: product.description,
      categoryId: product.categoryId,
      price: product.price,
      discountedPrice: product.discountedPrice,
      unit: product.unit,
      stockQuantity: product.stockQuantity,
      imageUrl: product.imageUrl,
      isActive: product.isActive,
    });

    setEditingProduct(product.id);
    setError("");
    setMode("edit");
  };

  // Cancel form
  const handleCancel = () => {
    setMode("list");
    setEditingProduct(null);
    setForm(initialForm);
    setError("");
  };

  // Create or update product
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
      await loadProducts();
    } catch (err) {
      console.error("Save product error:", err);
      setError(
        err instanceof Error ? err.message : "Failed to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete product
  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      await deleteProduct(id);

      setProducts((previous) =>
        previous.filter((product) => product.id !== id)
      );
    } catch (err) {
      console.error("Delete product error:", err);
      setError(
        err instanceof Error ? err.message : "Failed to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="mx-auto max-w-4xl">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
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

      {/* Error */}
      {error && (
        <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Product Form */}
      {mode !== "list" && (
        <div className="mb-8 rounded bg-white p-6 shadow">
          <h2 className="mb-4 text-xl font-semibold">
            {mode === "create" ? "Add Product" : "Edit Product"}
          </h2>

          <form onSubmit={handleSubmit}>
            {/* Name */}
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">
                Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => onChange("name", e)}
                required
                className="w-full rounded border px-3 py-2 text-slate-900"
              />
            </div>

            {/* Description */}
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) => onChange("description", e)}
                rows={3}
                className="w-full rounded border px-3 py-2 text-slate-900"
              />
            </div>

            {/* Category */}
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">
                Category ID
              </label>
              <input
                type="text"
                value={form.categoryId}
                onChange={(e) => onChange("categoryId", e)}
                required
                placeholder="Enter category ID"
                className="w-full rounded border px-3 py-2 text-slate-900"
              />
            </div>

            {/* Price */}
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">
                Price
              </label>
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

            {/* Discounted Price */}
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

            {/* Unit */}
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">
                Unit
              </label>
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

            {/* Stock */}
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

            {/* Image URL */}
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">
                Image URL
              </label>
              <input
                type="url"
                value={form.imageUrl ?? ""}
                onChange={(e) => onChange("imageUrl", e)}
                placeholder="Optional image URL"
                className="w-full rounded border px-3 py-2 text-slate-900"
              />
            </div>

            {/* Active status */}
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

            {/* Actions */}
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

      {/* Products List */}
      <div className="rounded bg-white shadow">
        {loading ? (
          <p className="p-6 text-center text-slate-500">
            Loading products...
          </p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {products.map((product) => (
              <li
                key={product.id}
                className="flex items-center gap-3 p-4"
              >
                <img
                  src={product.imageUrl || "/placeholder.svg"}
                  alt={product.name}
                  className="h-12 w-12 rounded object-cover"
                />

                <div className="flex-1">
                  <div className="font-medium text-slate-900">
                    {product.name}
                  </div>

                  <div className="text-sm text-slate-500">
                    Category: {product.categoryName || "—"} · Stock:{" "}
                    {product.stockQuantity}
                  </div>

                  <div className="text-sm text-slate-600">
                    Price: {product.price}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => handleEdit(product)}
                    title="Edit"
                    className="text-primary-600 hover:text-primary-800"
                  >
                    <Edit3Icon className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(product.id)}
                    disabled={deletingId === product.id}
                    title="Delete"
                    className="text-red-600 hover:text-red-800 disabled:opacity-50"
                  >
                    <Trash2Icon className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}

            {products.length === 0 && (
              <li className="p-6 text-center text-slate-500">
                No products found.
              </li>
            )}
          </ul>
        )}
      </div>
    </section>
  );
}
