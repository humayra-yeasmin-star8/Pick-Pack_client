"use client";

import { useEffect, useState } from "react";
import { useStoreManager } from "@/lib/store-manager/api";
import {
  PackageIcon,
  Trash2Icon,
  Edit3Icon,
  SaveIcon,
  ImageIcon,
} from "lucide-react";
import { useNavigate } from "next/navigation";

export function ProductsPage() {
  const {
    listProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useStoreManager();

  const [products, setProducts] = useState<{
    id: string;
    name: string;
    price: number;
    stockQuantity: number;
    imageUrl: string | null;
    categoryName: string | null;
  }[]>([]);

  const [form, setForm] = useState({
    name: "",
    description: "",
    categoryId: "",
    price: 0,
    discountedPrice: null,
    unit: "kg",
    stockQuantity: 0,
    imageUrl: null,
    isActive: true,
  });

  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      try {
        const { data } = await listProducts({ page: 1, pageSize: 10 });
        setProducts(data);
      } catch (err) {
        console.error("Products list error:", err);
      }
    }
    load();
  }, [listProducts]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await createProduct({
        name: form.name,
        description: form.description,
        categoryId: form.categoryId,
        price: form.price,
        discountedPrice: form.discountedPrice,
        unit: form.unit,
        stockQuantity: form.stockQuantity,
        imageUrl: form.imageUrl,
      });
      setProducts((prev) => [...prev, data.data]);
      setForm({
        name: "",
        description: "",
        categoryId: "",
        price: 0,
        discountedPrice: null,
        unit: "kg",
        stockQuantity: 0,
        imageUrl: null,
        isActive: true,
      });
      setMode("list");
      // Show success - in real app use toast
      alert("Product created successfully");
    } catch (err) {
      console.error("Create product error:", err);
    }
  };

  const handleEdit = async (productId: string) => {
    setEditingProduct(productId);
    const product = products.find((p) => p.id === productId);
    if (product) {
      setForm({
        name: product.name,
        description: product.description || "",
        categoryId: product.categoryId || "",
        price: product.price,
        discountedPrice: product.discountedPrice,
        unit: product.unit || "kg",
        stockQuantity: product.stockQuantity,
        imageUrl: product.imageUrl,
        isActive: product.isActive,
      });
    }
    setMode("edit");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    try {
      const { data } = await updateProduct(editingProduct, {
        name: form.name,
        description: form.description,
        categoryId: form.categoryId,
        price: form.price,
        discountedPrice: form.discountedPrice,
        unit: form.unit,
        stockQuantity: form.stockQuantity,
        imageUrl: form.imageUrl,
        isActive: form.isActive,
      });
      setProducts(
        products.map((p) => (p.id === editingProduct ? data.data : p))
      );
      setMode("list");
      setEditingProduct(null);
      alert("Product updated successfully");
    } catch (err) {
      console.error("Update product error:", err);
    }
  };

  const handleDelete = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await deleteProduct(productId);
      setProducts(products.filter((p) => p.id !== productId));
      alert("Product deleted successfully");
    } catch (err) {
      console.error("Delete product error:", err);
    }
  };

  return (
    <section className="prose max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">
        Products <PackageIcon className="inline ml-2 h-4 w-4" />
      </h1>

      {/* Product form */}
      {mode !== "list" && (
        <div className="bg-white p-6 rounded mb-8 shadow">
          <h2 className="text-xl font-semibold mb-4">
            {mode === "create" ? "Add Product" : "Edit Product"}
          </h2>
          <form onSubmit={mode === "create" ? handleCreate : handleUpdate}>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })}
                required
                className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500"
                rows={3}
              /></textarea>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Category</label>
              <select
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select category</option>
                <option value="fruits">Fruits</option>
                <option value="vegetables">Vegetables</option>
                <option value="dairy">Dairy</option>
                <option value="bakery">Bakery</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Price</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: Number(e.target.value) })}
                step="0.01"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Discounted Price</label>
              <input
                type="number"
                value={form.discountedPrice}
                onChange={(e) =>
                  setForm({ ...form, discountedPrice: form.discountedPrice
                    ? Number(e.target.value)
                    : null})}
                step="0.01"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Unit</label>
              <select
                value={form.unit}
                onChange={(e) =>
                  setForm({ ...form, unit: e.target.value })}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="kg">kg</option>
                <option value="pcs">pcs</option>
                <option value="liters">liters</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Stock Quantity</label>
              <input
                type="number"
                value={form.stockQuantity}
                onChange={(e) =>
                  setForm({ ...form, stockQuantity: Number(e.target.value) })}
                step="1"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium mb-1">Image URL</label>
              <input
                type="text"
                value={form.imageUrl}
                onChange={(e) =>
                  setForm({ ...form, imageUrl: e.target.value})}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Optional image URL"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 bg-primary-600 text-white py-2 px-4 rounded hover:bg-primary-700"
              >
                {mode === "create" ? "Add Product" : "Update Product"}
              </button>
              <button
                type="button"
                onClick={() => setMode("list")}
                className="flex-1 bg-slate-200 text-slate-700 py-2 px-4 rounded hover:bg-slate-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Products list */}
      <div>
        <ul className="divide-y divide-slate-200">
          {products.map((p) => (
            <li key={p.id} className="py-3 flex items-center gap-3">
              <img
                src={p.imageUrl || "/placeholder.svg"}
                alt={p.name}
                className="h-8 w-8 object-cover rounded"
              />
              <div className="flex-1">
                <div className="font-medium">{p.name}</div>
                <div className="text-sm text-slate-500">
                  Category: {p.categoryName || "—"} • Stock: {p.stockQuantity}
                </div>
              </div>

              <div className="flex gap-1">
                <button
                  onClick={() => handleEdit(p.id)}
                  className="text-primary-600 hover:text-primary-800 text-sm"
                  title="Edit"
                >
                  <Edit3Icon className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="text-red-600 hover:text-red-800 text-sm"
                  title="Delete"
                >
                  <Trash2Icon className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
          {products.length === 0 && (
            <li className="py-3 text-slate-500">No products found</li>
          )}
        </ul>
      </div>
    </section>
  );
}