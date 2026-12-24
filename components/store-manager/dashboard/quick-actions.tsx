"use client";

import Link from "next/link";
import {
  ArrowUpRightIcon,
  BoxesIcon,
  ClipboardListIcon,
  PackageIcon,
  PackagePlusIcon,
  type LucideIcon,
} from "lucide-react";

import type { StoreManagerSummary } from "@/lib/store-manager/types";
import { cn } from "@/lib/utils";
import { DASHBOARD_CARD_CLASS } from "./shared";

type QuickAction = {
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

const ACTIONS: QuickAction[] = [
  {
    label: "Add New Product",
    description: "List a new item in your store",
    href: "/store-manager/products?new=1",
    icon: PackagePlusIcon,
  },
  {
    label: "Manage Products",
    description: "Edit listings, prices and availability",
    href: "/store-manager/products",
    icon: PackageIcon,
  },
  {
    label: "View Orders",
    description: "Track and update customer orders",
    href: "/store-manager/orders",
    icon: ClipboardListIcon,
  },
  {
    label: "Manage Inventory",
    description: "Review low-stock and unavailable items",
    href: "/store-manager/products?stock=low",
    icon: BoxesIcon,
  },
];

export function QuickActions({
  store,
}: {
  store: StoreManagerSummary["store"] | null;
}) {
  return (
    <section className={cn(DASHBOARD_CARD_CLASS, "p-5")}>
      <h2 className="text-sm font-extrabold tracking-tight text-brand-ink">
        Quick actions
      </h2>
      <p className="mt-0.5 text-xs text-console-muted">
        Shortcuts to your daily tasks
      </p>

      <ul className="mt-4 space-y-2">
        {ACTIONS.map((action) => (
          <li key={action.label}>
            <Link
              href={action.href}
              className="group flex items-center gap-3 rounded-xl border border-console-line bg-console-canvas/60 px-3 py-2.5 transition hover:border-brand-green/30 hover:bg-brand-green-soft/40"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-brand-green shadow-xs">
                <action.icon aria-hidden="true" className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-brand-ink">
                  {action.label}
                </span>
                <span className="block truncate text-[11px] text-console-muted">
                  {action.description}
                </span>
              </span>
              <ArrowUpRightIcon
                aria-hidden="true"
                className="size-3.5 shrink-0 text-console-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-green"
              />
            </Link>
          </li>
        ))}
      </ul>

      {store ? (
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-console-line bg-console-soft/70 px-3 py-2.5 text-xs">
          <span className="min-w-0 truncate font-semibold text-[#4c5d52]">
            {store.name}
          </span>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
              store.status.toLowerCase() === "active"
                ? "bg-brand-green-soft text-brand-green-dark"
                : "bg-brand-yellow-soft text-[#92400e]",
            )}
          >
            {store.status}
          </span>
        </div>
      ) : null}
    </section>
  );
}
