"use client";

import * as React from "react";

import { Spinner } from "@/components/common/skeletons";
import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { DataTable, type DataTableColumn } from "@/components/admin/data-table";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { useToast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin/api";
import { formatNumber } from "@/lib/admin/format";
import type { AdminCategory } from "@/lib/admin/types";

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-brand-border bg-white px-3.5 text-sm text-brand-ink outline-none transition focus:border-brand-green focus:ring-3 focus:ring-brand-green/15";

const EDIT_BUTTON =
  "rounded-full border border-brand-border bg-white px-3 py-1.5 text-xs font-bold text-brand-ink transition hover:bg-[#f7f3e8]";

function CategoryForm({
  category,
  onSaved,
  onCancel,
}: {
  /** Leave out to add a new category. */
  category: AdminCategory | null;
  onSaved: (message: string) => void;
  onCancel: () => void;
}) {
  const [error, setError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const input = {
      name: String(values.get("name") ?? "").trim(),
      description: String(values.get("description") ?? "").trim(),
    };
    setError(null);
    setIsSaving(true);
    try {
      const { data } = category
        ? await adminApi.updateCategory(category.id, input)
        : await adminApi.createCategory(input);
      form.reset();
      onSaved(`${data.name} was ${category ? "updated" : "added"}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the category.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-brand-border bg-white p-5"
    >
      <h2 className="mb-4 text-sm font-extrabold text-brand-ink">
        {category ? `Edit ${category.name}` : "Add a category"}
      </h2>
      <div className="grid gap-4 md:grid-cols-[1fr_2fr_auto] md:items-end">
        <label className="text-sm font-semibold text-brand-ink">
          <span className="mb-1.5 block">Name</span>
          <input
            name="name"
            defaultValue={category?.name}
            required
            minLength={2}
            maxLength={60}
            className={INPUT_CLASS}
          />
        </label>
        <label className="text-sm font-semibold text-brand-ink">
          <span className="mb-1.5 block">
            Description <span className="font-normal text-[#6b7a70]">(optional)</span>
          </span>
          <input
            name="description"
            defaultValue={category?.description}
            maxLength={300}
            className={INPUT_CLASS}
          />
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-green px-5 text-sm font-semibold text-white transition hover:bg-brand-green-dark disabled:opacity-60"
          >
            {isSaving ? <Spinner /> : null}
            {isSaving ? "Saving..." : category ? "Save" : "Add"}
          </button>
          {category ? (
            <button
              type="button"
              onClick={onCancel}
              className="h-11 rounded-full border border-brand-border bg-white px-5 text-sm font-semibold text-brand-ink transition hover:bg-[#f7f3e8]"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </form>
  );
}

export default function AdminCategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = React.useState<AdminCategory[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [editing, setEditing] = React.useState<AdminCategory | null>(null);
  const [reloadToken, setReloadToken] = React.useState(0);
  const refresh = () => setReloadToken((token) => token + 1);

  React.useEffect(() => {
    let active = true;
    adminApi.listCategories().then(
      ({ data }) => {
        if (!active) return;
        setCategories(data);
        setError(null);
      },
      (cause: unknown) => {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : "Could not load categories.");
      },
    );
    return () => {
      active = false;
    };
  }, [reloadToken]);

  function handleSaved(message: string) {
    showToast(message, "success");
    setEditing(null);
    refresh();
  }

  async function run(save: () => Promise<unknown>, message: string) {
    try {
      await save();
      handleSaved(message);
    } catch (cause) {
      showToast(
        cause instanceof Error ? cause.message : "Could not update the category.",
        "error",
      );
    }
  }

  const columns: Array<DataTableColumn<AdminCategory>> = [
    {
      key: "name",
      header: "Category",
      cell: (category) => (
        <div>
          <p className="text-sm font-bold text-brand-ink">{category.name}</p>
          <p className="text-xs text-[#6b7a70]">{category.description || category.slug}</p>
        </div>
      ),
    },
    {
      key: "products",
      header: "Products",
      cell: (category) => formatNumber(category.productCount),
    },
    {
      key: "status",
      header: "Status",
      cell: (category) => (
        <StatusBadge status={category.isActive ? "active" : "inactive"} />
      ),
    },
    {
      key: "actions",
      header: "Management",
      className: "text-right",
      cell: (category) => (
        <span className="inline-flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => setEditing(category)}
            aria-label={`Edit ${category.name}`}
            className={EDIT_BUTTON}
          >
            Edit
          </button>
          <ConfirmActionButton
            key={String(category.isActive)}
            label={category.isActive ? "Deactivate" : "Activate"}
            confirmLabel={category.isActive ? "Deactivate" : "Activate"}
            tone={category.isActive ? "neutral" : "success"}
            onConfirm={() =>
              run(
                () => adminApi.updateCategory(category.id, { isActive: !category.isActive }),
                `${category.name} is now ${category.isActive ? "inactive" : "active"}.`,
              )
            }
          />
          {category.productCount === 0 ? (
            <ConfirmActionButton
              label="Delete"
              confirmLabel="Delete"
              tone="danger"
              onConfirm={() =>
                run(() => adminApi.deleteCategory(category.id), `${category.name} was deleted.`)
              }
            />
          ) : null}
        </span>
      ),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <PageHeader
        eyebrow="Admin"
        title="Categories"
        description="Store managers choose from the active categories. A category can be deleted once it has no products."
      />
      <CategoryForm
        key={editing?.id ?? "new"}
        category={editing}
        onSaved={handleSaved}
        onCancel={() => setEditing(null)}
      />
      <DataTable
        caption="Product categories"
        columns={columns}
        rows={categories ?? []}
        getRowKey={(category) => category.id}
        isLoading={!categories}
        error={error}
        onRetry={refresh}
        emptyTitle="No categories yet"
        emptyDescription="Add the first category above."
      />
    </div>
  );
}
