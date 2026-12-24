"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Edit3Icon, EyeIcon, PackageIcon, Trash2Icon } from "lucide-react";

import { EmptyState, ErrorState, ListSkeleton } from "@/components/admin/data-states";
import { ProductImage } from "@/components/products/product-image";
import { ProductForm, StoreNotReady } from "@/components/store-manager/product-form";
import { StockStatusBadge } from "@/components/store-manager/dashboard/shared";
import { useToast } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/admin/format";
import {
  StoreManagerApiError,
  type ProductCategory,
  type ProductInput,
  type StoreManagerProduct,
} from "@/lib/store-manager/api";
import { LOW_STOCK_THRESHOLD } from "@/lib/store-manager/dashboard-data";
import type { StoreManagerSummary } from "@/lib/store-manager/types";
import { useStoreManager } from "@/lib/store-manager/useStoreManager";

const PRODUCTS_PATH = "/store-manager/products";

const ICON_BUTTON =
  "rounded-full p-2 text-console-muted transition hover:bg-console-soft hover:text-brand-green-dark disabled:opacity-50";

type PageData = {
  store: StoreManagerSummary["store"];
  products: StoreManagerProduct[];
  categories: ProductCategory[];
};

function ProductPhoto({ product, size }: { product: StoreManagerProduct; size: string }) {
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-console-soft ${size}`}
    >
      {product.imageUrl ? (
        <ProductImage src={product.imageUrl} alt="" fill sizes="96px" className="object-cover" />
      ) : (
        <PackageIcon aria-hidden="true" className="size-5 text-console-muted" />
      )}
    </span>
  );
}

function Price({ product }: { product: StoreManagerProduct }) {
  return product.discountedPrice !== null ? (
    <>
      {formatCurrency(product.discountedPrice)}{" "}
      <s className="font-normal text-console-muted">{formatCurrency(product.price)}</s>
    </>
  ) : (
    formatCurrency(product.price)
  );
}

function ProductDetails({ product }: { product: StoreManagerProduct }) {
  const rows = [
    { label: "Price", value: <Price product={product} /> },
    { label: "Stock", value: product.stockQuantity },
    { label: "Unit", value: product.unit || "—" },
    { label: "Store", value: product.storeName || "—" },
    { label: "In the shop", value: product.isActive ? "Shown" : "Hidden" },
  ];

  return (
    <section className="rounded-2xl border border-console-line bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <ProductPhoto product={product} size="size-20" />
          <div>
            <h2 className="text-lg font-extrabold text-brand-ink">{product.name}</h2>
            <p className="mt-1 text-sm text-console-muted">
              {product.categoryName ?? "Uncategorized"}
            </p>
          </div>
        </div>
        <StockStatusBadge product={product} />
      </div>
      <dl className="mt-5 grid gap-4 border-t border-console-line pt-5 text-sm sm:grid-cols-3">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="text-xs font-semibold text-console-muted">{row.label}</dt>
            <dd className="mt-1 font-bold text-brand-ink">{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm leading-6 text-console-muted">
        {product.description || "No description."}
      </p>
      <div className="mt-5 flex gap-3">
        <Link
          href={`${PRODUCTS_PATH}?edit=${encodeURIComponent(product.id)}`}
          className="rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-dark"
        >
          Edit product
        </Link>
        <Link
          href={PRODUCTS_PATH}
          className="rounded-full border border-console-line bg-white px-5 py-2.5 text-sm font-semibold text-brand-ink transition hover:bg-console-soft"
        >
          Close
        </Link>
      </div>
    </section>
  );
}

function ProductsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { getDashboardSummary, listProducts, listCategories, createProduct, updateProduct, deleteProduct } =
    useStoreManager();

  // The address decides what is open, so links and the back button work.
  const isAdding = searchParams.get("new") === "1";
  const editId = searchParams.get("edit");
  const viewId = searchParams.get("view");
  const lowStockOnly = searchParams.get("stock") === "low";

  const [data, setData] = React.useState<PageData | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [reloadToken, setReloadToken] = React.useState(0);
  const reload = () => setReloadToken((token) => token + 1);

  React.useEffect(() => {
    let active = true;
    Promise.all([getDashboardSummary(), listProducts({ page: 1, pageSize: 100 }), listCategories()])
      .then(([summary, products, categories]) => {
        if (!active) return;
        setData({ store: summary.data.store, products: products.data, categories: categories.data });
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        if (cause instanceof StoreManagerApiError && cause.code === "STORE_NOT_FOUND") {
          setData({ store: null, products: [], categories: [] });
          return;
        }
        setError(cause instanceof Error ? cause.message : "Could not load your products.");
      });
    return () => {
      active = false;
    };
  }, [getDashboardSummary, listProducts, listCategories, reloadToken]);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) {
    return <ListSkeleton label="Loading products" />;
  }

  const { store, products, categories } = data;
  const selected = products.find((product) => product.id === (editId ?? viewId));
  const canAdd = store?.status === "approved";
  const visibleProducts = lowStockOnly
    ? products.filter((product) => product.stockQuantity <= LOW_STOCK_THRESHOLD)
    : products;

  async function handleSave(input: ProductInput) {
    const { data: saved } = editId
      ? await updateProduct(editId, input)
      : await createProduct(input);
    showToast(`${saved.name} was ${editId ? "updated" : "added"}.`, "success");
    router.replace(PRODUCTS_PATH);
    reload();
  }

  async function handleDelete(product: StoreManagerProduct) {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    setDeletingId(product.id);
    try {
      await deleteProduct(product.id);
      showToast(`${product.name} was deleted.`, "success");
      if (product.id === editId || product.id === viewId) router.replace(PRODUCTS_PATH);
      reload();
    } catch (cause) {
      showToast(cause instanceof Error ? cause.message : "Could not delete the product.", "error");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-brand-ink">Products</h1>
          {store ? <p className="mt-0.5 text-sm text-console-muted">{store.name}</p> : null}
        </div>
        {canAdd && !isAdding ? (
          <Link
            href={`${PRODUCTS_PATH}?new=1`}
            className="rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-dark"
          >
            Add product
          </Link>
        ) : null}
      </div>

      {!canAdd ? <StoreNotReady status={store?.status ?? null} /> : null}
      {(isAdding && canAdd) || (editId && selected) ? (
        <ProductForm
          key={editId ?? "new"}
          product={editId ? selected : undefined}
          storeName={store?.name ?? ""}
          categories={categories}
          onSave={handleSave}
          onCancel={() => router.replace(PRODUCTS_PATH)}
        />
      ) : null}
      {viewId && !editId && selected ? <ProductDetails product={selected} /> : null}
      {(editId ?? viewId) && !selected ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          This product was not found in your store.
        </p>
      ) : null}

      {lowStockOnly ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f2dda6] bg-brand-yellow-soft/50 px-4 py-3 text-sm">
          <p className="font-semibold text-[#92400e]">
            Showing products with {LOW_STOCK_THRESHOLD} or fewer left
          </p>
          <Link href={PRODUCTS_PATH} className="font-bold text-brand-green-dark hover:underline">
            Show all products
          </Link>
        </div>
      ) : null}

      {visibleProducts.length === 0 ? (
        <EmptyState
          title={lowStockOnly ? "Nothing is running low" : "You have no products yet"}
          description={
            lowStockOnly
              ? "Every product has enough stock."
              : canAdd
                ? "Use Add product to list your first one."
                : "You can add products once your store is approved."
          }
        />
      ) : (
        <ul className="divide-y divide-console-line overflow-hidden rounded-2xl border border-console-line bg-white shadow-sm">
          {visibleProducts.map((product) => (
            <li key={product.id} className="flex items-center gap-3 p-4">
              <ProductPhoto product={product} size="size-12" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-brand-ink">{product.name}</p>
                <p className="truncate text-xs text-console-muted">
                  {product.categoryName ?? "Uncategorized"} · {product.stockQuantity} in stock
                </p>
                <p className="text-sm font-semibold text-brand-ink">
                  <Price product={product} />
                </p>
              </div>
              <span className="hidden sm:block">
                <StockStatusBadge product={product} />
              </span>
              <div className="flex shrink-0">
                <Link
                  href={`${PRODUCTS_PATH}?view=${encodeURIComponent(product.id)}`}
                  aria-label={`View ${product.name}`}
                  className={ICON_BUTTON}
                >
                  <EyeIcon className="size-4" />
                </Link>
                <Link
                  href={`${PRODUCTS_PATH}?edit=${encodeURIComponent(product.id)}`}
                  aria-label={`Edit ${product.name}`}
                  className={ICON_BUTTON}
                >
                  <Edit3Icon className="size-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(product)}
                  disabled={deletingId === product.id}
                  aria-label={`Delete ${product.name}`}
                  className={`${ICON_BUTTON} hover:bg-red-50 hover:text-red-600`}
                >
                  <Trash2Icon className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function ProductsPage() {
  return (
    <section className="mx-auto w-full max-w-5xl space-y-5">
      <React.Suspense fallback={<ListSkeleton label="Loading products" />}>
        <ProductsPageContent />
      </React.Suspense>
    </section>
  );
}
