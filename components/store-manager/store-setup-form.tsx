"use client";

import * as React from "react";

import { Spinner } from "@/components/common/skeletons";
import { useToast } from "@/components/ui/toast";
import { useStoreManager } from "@/lib/store-manager/useStoreManager";

const FIELDS = [
  { name: "storeName", label: "Store name", required: true, minLength: 2, maxLength: 100 },
  { name: "phone", label: "Phone", type: "tel", required: true, maxLength: 20, placeholder: "+8801XXXXXXXXX" },
  { name: "email", label: "Store email", type: "email", maxLength: 254 },
  { name: "addressLine", label: "Address", required: true, maxLength: 200, placeholder: "House, road" },
  { name: "area", label: "Area", maxLength: 200 },
  { name: "city", label: "City", required: true, maxLength: 200 },
];

const INPUT_CLASS =
  "w-full rounded-2xl border border-console-line bg-white px-4 py-2.5 text-sm text-brand-ink outline-none focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50";

export function StoreSetupForm({ onCreated }: { onCreated: () => void }) {
  const { createStore } = useStoreManager();
  const { showToast } = useToast();
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "").trim();

    setError(null);
    setSubmitting(true);
    try {
      await createStore({
        storeName: read("storeName"),
        description: read("description"),
        phone: read("phone"),
        email: read("email"),
        address: {
          addressLine: read("addressLine"),
          area: read("area"),
          city: read("city"),
        },
      });
      showToast("Store submitted for admin approval.", "success");
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your store.");
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-console-line bg-white p-5 shadow-sm sm:p-6"
    >
      <h3 className="text-base font-extrabold tracking-tight text-brand-ink">Set up your store</h3>
      <p className="mt-2 text-sm leading-6 text-console-muted">
        An admin reviews new stores. You can add products once yours is approved.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {FIELDS.map(({ label, ...input }) => (
          <label key={input.name} className="block text-sm font-semibold text-brand-ink">
            <span className="mb-1.5 block">
              {label}
              {input.required ? null : (
                <span className="font-normal text-console-muted"> (optional)</span>
              )}
            </span>
            <input {...input} className={INPUT_CLASS} />
          </label>
        ))}
        <label className="block text-sm font-semibold text-brand-ink sm:col-span-2">
          <span className="mb-1.5 block">
            Description <span className="font-normal text-console-muted">(optional)</span>
          </span>
          <textarea name="description" rows={3} maxLength={1000} className={INPUT_CLASS} />
        </label>
      </div>

      {error ? (
        <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-dark disabled:opacity-60"
      >
        {submitting ? <Spinner /> : null}
        {submitting ? "Creating store..." : "Create store"}
      </button>
    </form>
  );
}
