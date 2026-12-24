"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  Clock3Icon,
  RefreshCwIcon,
  ShieldIcon,
  StoreIcon,
} from "lucide-react";

import { useStoreManager } from "@/lib/store-manager/useStoreManager";
import type { StoreManagerSummary } from "@/lib/store-manager/types";
import { cn } from "@/lib/utils";

type LoadState = "loading" | "ready" | "error";

function statusLabel(status: string): string {
  const value = status.trim().toLowerCase();
  if (!value) return "Unknown";
  return value.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function statusTone(status: string): {
  badge: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  note: string;
} {
  const value = status.trim().toLowerCase();
  if (value === "approved" || value === "active") {
    return {
      badge: "bg-brand-green-soft text-brand-green-dark ring-1 ring-brand-green/20",
      icon: CheckCircle2Icon,
      note: "Your store is approved. Store visibility/selling eligibility is controlled by platform rules.",
    };
  }
  if (value === "pending_approval" || value === "pending") {
    return {
      badge: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
      icon: Clock3Icon,
      note: "Your store registration is pending admin review.",
    };
  }
  if (value === "rejected" || value === "inactive" || value === "blocked") {
    return {
      badge: "bg-red-50 text-red-700 ring-1 ring-red-200",
      icon: AlertCircleIcon,
      note: "This store is not currently active for selling. Contact platform admin for next steps.",
    };
  }
  return {
    badge: "bg-console-soft text-console-muted ring-1 ring-console-line",
    icon: ShieldIcon,
    note: "Store status was loaded from your assigned store record.",
  };
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-console-line bg-console-canvas/40 p-4">
      <p className="text-[11px] font-bold tracking-[0.14em] text-console-muted uppercase">{label}</p>
      <div className="mt-2 text-sm font-semibold text-brand-ink break-words">{value}</div>
    </div>
  );
}

export default function MyStorePage() {
  const { getDashboardSummary } = useStoreManager();
  const [state, setState] = React.useState<LoadState>("loading");
  const [summary, setSummary] = React.useState<StoreManagerSummary | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [refreshing, setRefreshing] = React.useState(false);
  const [reloadToken, setReloadToken] = React.useState(0);

  React.useEffect(() => {
    let active = true;

    getDashboardSummary()
      .then((result) => {
        if (!active) return;
        setSummary(result.data);
        setError(null);
        setState("ready");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load store information.");
        setState("error");
      })
      .finally(() => {
        if (active) setRefreshing(false);
      });

    return () => {
      active = false;
    };
  }, [getDashboardSummary, reloadToken]);

  function refresh() {
    setError(null);
    setState("loading");
    setRefreshing(true);
    setReloadToken((t) => t + 1);
  }

  const store = summary?.store ?? null;
  const tone = statusTone(store?.status ?? "");
  const StatusIcon = tone.icon;

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-console-line bg-white px-5 py-4 shadow-[0_6px_20px_-18px_rgba(20,38,28,0.35)] sm:px-6">
        <div className="flex items-center gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-green-soft text-brand-green">
            <StoreIcon aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-extrabold tracking-tight text-brand-ink sm:text-lg">My Store</h2>
            <p className="mt-0.5 text-xs text-console-muted">
              View your assigned store information. Only your own store data is shown.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={refreshing || state === "loading"}
          className="inline-flex items-center gap-2 rounded-full border border-console-line bg-white px-4 py-2 text-xs font-bold text-brand-ink transition hover:border-brand-green/40 hover:bg-brand-green-soft/50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCwIcon aria-hidden="true" className={cn("size-3.5 text-brand-green", refreshing && "animate-spin")} />
          {refreshing ? "Refreshing" : "Refresh"}
        </button>
      </section>

      {state === "loading" ? (
        <div aria-busy="true" aria-label="Loading store information" className="space-y-4">
          <div className="h-40 animate-pulse rounded-2xl border border-console-line bg-white" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl border border-console-line bg-white" />
            ))}
          </div>
        </div>
      ) : state === "error" ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center">
          <p className="text-sm font-semibold text-red-700">Could not load store information.</p>
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={refresh}
            className="mt-4 inline-flex items-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50"
          >
            Try again
          </button>
        </div>
      ) : !store ? (
        <div className="rounded-2xl border border-dashed border-console-line bg-white px-6 py-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-console-soft text-console-muted">
            <StoreIcon className="size-6" aria-hidden="true" />
          </span>
          <p className="mt-4 text-base font-bold text-brand-ink">No store assigned</p>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-console-muted">
            No store record is assigned to this store manager account. If you recently registered, your store may still need to be created or approved by an admin.
          </p>
          <Link
            href="/store-manager/dashboard"
            className="mt-5 inline-flex items-center rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to dashboard
          </Link>
        </div>
      ) : (
        <>
          <section className="rounded-2xl border border-console-line bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-[0.14em] text-console-muted uppercase">Store record</p>
                <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-brand-ink">{store.name || "Unnamed store"}</h3>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-console-muted">
                  This information is loaded from your assigned store via the existing store-manager API.
                </p>
              </div>
              <span className={cn("inline-flex items-center gap-2 self-start rounded-full px-3 py-1.5 text-xs font-bold", tone.badge)}>
                <StatusIcon className="size-4" aria-hidden="true" />
                {statusLabel(store.status)}
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Store name" value={store.name || "—"} />
              <Field label="Store ID" value={<span className="font-mono text-xs sm:text-sm">{store.id || "—"}</span>} />
              <Field label="Status" value={statusLabel(store.status)} />
            </div>

            <div className="mt-5 rounded-2xl border border-brand-border/70 bg-brand-cream/40 p-4">
              <p className="text-sm font-semibold text-brand-ink">Status note</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{tone.note}</p>
            </div>
          </section>

          <section className="rounded-2xl border border-console-line bg-white p-5 shadow-sm sm:p-6">
            <h3 className="text-base font-extrabold tracking-tight text-brand-ink">Store management</h3>
            <p className="mt-2 text-sm leading-6 text-console-muted">
              Editing store details is not available here because the current store-manager API does not expose a store update endpoint for store-owned profile fields (such as description, contact details, address, or logo). The available real store-manager endpoints provide store identity/status (dashboard/profile) and store-scoped products/orders/profile management.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/store-manager/products"
                className="inline-flex items-center rounded-full bg-brand-green px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-green/90"
              >
                Manage products
              </Link>
              <Link
                href="/store-manager/orders"
                className="inline-flex items-center rounded-full border border-console-line bg-white px-4 py-2 text-sm font-semibold text-brand-ink transition hover:bg-console-soft"
              >
                Manage orders
              </Link>
              <Link
                href="/store-manager/profile"
                className="inline-flex items-center rounded-full border border-console-line bg-white px-4 py-2 text-sm font-semibold text-brand-ink transition hover:bg-console-soft"
              >
                Manager profile
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-console-line bg-white p-5 shadow-sm sm:p-6">
            <h3 className="text-base font-extrabold tracking-tight text-brand-ink">Access & ownership</h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-console-muted">
              <li className="flex gap-2">
                <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-green" />
                This page uses authenticated store-manager API requests (`credentials: include`) and only shows the store returned for the logged-in store manager.
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-green" />
                Store-scoped operations (products/orders) are enforced by existing backend ownership checks; this page does not expose other managers&apos; stores.
              </li>
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
