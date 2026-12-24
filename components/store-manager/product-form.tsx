"use client";

import * as React from "react";
import Link from "next/link";
import { ImageIcon } from "lucide-react";

import { Spinner } from "@/components/common/skeletons";
import { ProductImage } from "@/components/products/product-image";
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

function isWebLink(value: string) {
  return /^https?:\/\//i.test(value) && URL.canParse(value);
}

function PhotoField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [failedLink, setFailedLink] = React.useState<string | null>(null);
  const link = value.trim();
  const canShow = isWebLink(link) && link !== failedLink;
  const problem =
    link && !isWebLink(link)
      ? "The link must start with https://"
      : link && link === failedLink
        ? "No photo opens from this link. Right-click the photo itself and choose \"Copy image address\"."
        : null;

  return (
    <div className="flex items-start gap-4 sm:col-span-2">
      <span className="relative mt-7 flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-console-line bg-console-soft">
        {canShow ? (
          <ProductImage
            src={link}
            alt="Product photo"
            fill
            sizes="96px"
            className="object-cover"
            onError={() => setFailedLink(link)}
          />
        ) : (
          <ImageIcon aria-hidden="true" className="size-6 text-console-muted" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <Field label="Photo link" optional>
          <input
            name="imageUrl"
            type="url"
            inputMode="url"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="https://example.com/photo.jpg"
            maxLength={2048}
            aria-describedby="photo-help"
            className={INPUT_CLASS}
          />
        </Field>
        <p id="photo-help" className="mt-2 text-xs text-console-muted">
          Paste the address of a photo that is already online. It shows here when the link works.
        </p>
        {problem ? (
          <p role="alert" className="mt-1 text-xs font-semibold text-red-600">
            {problem}
          </p>
        ) : null}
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
  const [imageUrl, setImageUrl] = React.useState(product?.imageUrl ?? "");
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // A product keeps its category even if an admin has since deactivated it.
  const options =
    product?.categoryId && !categories.some((category) => category.id === product.categoryId)
      ? [...categories, { id: product.categoryId, name: `${product.categoryName ?? "Unknown"} (inactive)` }]
      : categories;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "").trim();
    const price = Number(read("price"));
    const discountedPrice = read("discountedPrice") ? Number(read("discountedPrice")) : null;
    if (discountedPrice !== null && discountedPrice >= price) {
      setError("The sale price must be lower than the price.");
      return;
    }
    const photoLink = read("imageUrl");
    if (photoLink && !isWebLink(photoLink)) {
      setError("The photo link must start with https://");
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
        imageUrl: photoLink || null,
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
        <PhotoField value={imageUrl} onChange={setImageUrl} />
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
          disabled={isSaving}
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
