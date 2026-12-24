"use client";

import * as React from "react";
import Link from "next/link";
import { ImagePlusIcon } from "lucide-react";

import { Spinner } from "@/components/common/skeletons";
import { ProductImage } from "@/components/products/product-image";
import { preparePhoto } from "@/lib/photo";
import { storeManagerApi } from "@/lib/store-manager/api";
import type { ProductCategory, ProductInput, StoreManagerProduct } from "@/lib/store-manager/api";

const UNITS = ["kg", "500g", "1L", "500ml", "pcs", "dozen", "pack"];

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-console-line bg-white px-3.5 text-sm text-brand-ink outline-none transition focus:border-brand-green focus:ring-3 focus:ring-brand-green/15";

function Field({
  label,
  optional,
  className,
  children,
}: {
  label: string;
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={className}>
      <span className="mb-1.5 block text-sm font-semibold text-brand-ink">
        {label}
        {optional ? <span className="font-normal text-console-muted"> (optional)</span> : null}
      </span>
      {children}
    </label>
  );
}

function PhotoField({
  imageUrl,
  onChange,
  onBusyChange,
  error,
  onErrorChange,
}: {
  imageUrl: string | null;
  onChange: (url: string | null) => void;
  onBusyChange: (busy: boolean) => void;
  /** Why the last chosen photo was not uploaded. */
  error: string | null;
  onErrorChange: (error: string | null) => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = React.useState(false);

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Lets the same file be chosen again after an error.
    event.target.value = "";
    if (!file) return;
    onErrorChange(null);
    setIsUploading(true);
    onBusyChange(true);
    try {
      onChange(await storeManagerApi.uploadImage(await preparePhoto(file)));
    } catch (cause) {
      onErrorChange(cause instanceof Error ? cause.message : "Could not upload this photo.");
    } finally {
      setIsUploading(false);
      onBusyChange(false);
    }
  }

  return (
    <div className="sm:col-span-2">
      <p className="mb-1.5 text-sm font-semibold text-brand-ink">
        Photo <span className="font-normal text-console-muted">(optional)</span>
      </p>
      <div className="flex items-center gap-4">
        <span className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-console-line bg-console-soft">
          {imageUrl ? (
            <ProductImage src={imageUrl} alt="Product photo" fill sizes="96px" className="object-cover" />
          ) : (
            <ImagePlusIcon aria-hidden="true" className="size-6 text-console-muted" />
          )}
        </span>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            aria-label="Product photo"
            className="sr-only"
            tabIndex={-1}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full border border-console-line bg-white px-4 py-2 text-xs font-bold text-brand-ink transition hover:border-brand-green/40 hover:bg-brand-green-soft/50 disabled:opacity-60"
            >
              {isUploading ? <Spinner className="size-3.5" /> : null}
              {isUploading ? "Uploading..." : imageUrl ? "Change photo" : "Upload photo"}
            </button>
            {imageUrl && !isUploading ? (
              <button
                type="button"
                onClick={() => onChange(null)}
                className="rounded-full px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
              >
                Remove
              </button>
            ) : null}
          </div>
          <p className="mt-2 text-xs text-console-muted">Any photo up to 30 MB. Large photos are made smaller for you.</p>
          {error ? (
            <p role="alert" className="mt-1 text-xs font-semibold text-red-600">
              {error}{" "}
              <button type="button" onClick={() => onErrorChange(null)} className="underline">
                {imageUrl ? "Keep the current photo" : "Continue without a photo"}
              </button>
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function ProductForm({
  product,
  storeName,
  categories,
  onSave,
  onCancel,
}: {
  /** Leave out to add a new product. */
  product?: StoreManagerProduct;
  storeName: string;
  categories: ProductCategory[];
  onSave: (input: ProductInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [imageUrl, setImageUrl] = React.useState(product?.imageUrl ?? null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [photoError, setPhotoError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // A product keeps its category even if an admin has since deactivated it.
  const options =
    product?.categoryId && !categories.some((category) => category.id === product.categoryId)
      ? [...categories, { id: product.categoryId, name: `${product.categoryName ?? "Unknown"} (inactive)` }]
      : categories;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (photoError) {
      setError("Your photo was not uploaded. Choose another one, or use the link under the photo to continue.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "").trim();
    const price = Number(read("price"));
    const discountedPrice = read("discountedPrice") ? Number(read("discountedPrice")) : null;
    if (discountedPrice !== null && discountedPrice >= price) {
      setError("The sale price must be lower than the price.");
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      await onSave({
        name: read("name"),
        description: read("description"),
        categoryId: read("categoryId"),
        price,
        discountedPrice,
        unit: read("unit"),
        stockQuantity: Number(read("stockQuantity")),
        imageUrl,
        isActive: form.get("isActive") === "on",
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the product.");
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-console-line bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 className="text-base font-extrabold tracking-tight text-brand-ink">
        {product ? "Edit product" : "Add product"}
      </h2>
      <p className="mt-1 text-sm text-console-muted">
        Store: <span className="font-semibold text-brand-ink">{storeName}</span>
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <PhotoField
          imageUrl={imageUrl}
          onChange={setImageUrl}
          onBusyChange={setIsUploading}
          error={photoError}
          onErrorChange={(message) => {
            setPhotoError(message);
            setError(null);
          }}
        />
        <Field label="Name">
          <input name="name" defaultValue={product?.name} required maxLength={120} className={INPUT_CLASS} />
        </Field>
        <Field label="Category">
          <select name="categoryId" defaultValue={product?.categoryId ?? ""} required className={INPUT_CLASS}>
            <option value="" disabled>
              Choose a category
            </option>
            {options.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Price (BDT)">
          <input
            name="price"
            type="number"
            min="1"
            step="0.01"
            defaultValue={product?.price}
            required
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Sale price (BDT)" optional>
          <input
            name="discountedPrice"
            type="number"
            min="1"
            step="0.01"
            defaultValue={product?.discountedPrice ?? ""}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Unit">
          <input
            name="unit"
            list="product-units"
            defaultValue={product?.unit ?? "kg"}
            required
            maxLength={30}
            className={INPUT_CLASS}
          />
          <datalist id="product-units">
            {UNITS.map((unit) => (
              <option key={unit} value={unit} />
            ))}
          </datalist>
        </Field>
        <Field label="Stock quantity">
          <input
            name="stockQuantity"
            type="number"
            min="0"
            step="1"
            defaultValue={product?.stockQuantity}
            required
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Description" optional className="sm:col-span-2">
          <textarea
            name="description"
            rows={3}
            defaultValue={product?.description}
            className={`${INPUT_CLASS} h-auto py-2.5`}
          />
        </Field>
        <label className="flex items-center gap-2.5 text-sm text-brand-ink sm:col-span-2">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={product?.isActive ?? true}
            className="size-4 accent-brand-green"
          />
          Show this product in the shop
        </label>
      </div>

      {error ? (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSaving || isUploading}
          className="inline-flex items-center gap-2 rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-dark disabled:opacity-60"
        >
          {isSaving ? <Spinner /> : null}
          {isSaving ? "Saving..." : product ? "Save changes" : "Add product"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="rounded-full border border-console-line bg-white px-5 py-2.5 text-sm font-semibold text-brand-ink transition hover:bg-console-soft"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export function StoreNotReady({ status }: { status: string | null }) {
  return (
    <div className="rounded-2xl border border-dashed border-console-line bg-white px-6 py-12 text-center">
      <p className="text-base font-bold text-brand-ink">
        {status === null ? "Set up your store first" : "Your store is not approved yet"}
      </p>
      <p className="mt-2 text-sm text-console-muted">
        You can add products once an admin approves your store.
      </p>
      <Link
        href="/store-manager/store"
        className="mt-5 inline-flex rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white"
      >
        Go to My Store
      </Link>
    </div>
  );
}
