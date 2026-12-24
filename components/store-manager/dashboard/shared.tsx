import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import {
  formatStockQuantity,
  getStockLabel,
  getStockLevel,
  type StockLevel,
} from "@/lib/store-manager/dashboard-data";
import type { StoreManagerProduct } from "@/lib/store-manager/types";
import { cn } from "@/lib/utils";

export const DASHBOARD_CARD_CLASS =
  "rounded-2xl border border-console-line bg-white shadow-[0_6px_20px_-18px_rgba(20,38,28,0.35)]";

export const SKELETON_BLOCK_CLASS = "animate-pulse rounded-lg bg-console-soft";

type SectionHeaderProps = {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  action?: ReactNode;
};

export function SectionHeader({
  title,
  subtitle,
  icon: Icon,
  action,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-green-soft/70 text-brand-green">
          <Icon aria-hidden="true" className="size-4.5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-extrabold tracking-tight text-brand-ink sm:text-base">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-console-muted">{subtitle}</p>
        </div>
      </div>
      {action ? <div className="flex items-center gap-2">{action}</div> : null}
    </div>
  );
}

export function TextActionLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-brand-green-dark transition hover:bg-brand-green-soft/70 hover:text-brand-green"
    >
      {children}
    </Link>
  );
}

const STOCK_BADGE_CLASSES: Record<StockLevel, string> = {
  healthy: "border-brand-green/20 bg-brand-green-soft/70 text-brand-green-dark",
  low: "border-[#f2dda6] bg-brand-yellow-soft/70 text-[#92400e]",
  out: "border-red-200/80 bg-red-50 text-red-700",
  inactive: "border-console-line bg-console-soft text-console-muted",
};

export function StockStatusBadge({
  product,
  className,
}: {
  product: StoreManagerProduct;
  className?: string;
}) {
  const level = getStockLevel(product);
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap",
        STOCK_BADGE_CLASSES[level],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          level === "healthy" && "bg-brand-green",
          level === "low" && "bg-amber-500",
          level === "out" && "bg-red-500",
          level === "inactive" && "bg-[#9aa79e]",
        )}
      />
      {getStockLabel(level)}
    </span>
  );
}

export function StockQuantityText({
  product,
  className,
}: {
  product: StoreManagerProduct;
  className?: string;
}) {
  const level = getStockLevel(product);
  return (
    <span
      className={cn(
        "text-xs font-semibold tabular-nums",
        level === "out" ? "text-red-700" : "text-[#4c5d52]",
        level === "low" && "text-[#92400e]",
        className,
      )}
    >
      {formatStockQuantity(product.stockQuantity, product.unit)}
      {level === "low" ? " · Restock soon" : null}
      {level === "out" ? " · Unavailable" : null}
    </span>
  );
}

export function SectionEmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("px-5 py-10 text-center", className)}>
      <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-console-soft text-brand-green">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <p className="mt-3 text-sm font-bold text-brand-ink">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-console-muted">
        {description}
      </p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}
