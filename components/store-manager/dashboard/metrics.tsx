import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpRightIcon,
  BoxesIcon,
  type LucideIcon,
} from "lucide-react";

import type { StoreManagerSummary } from "@/lib/store-manager/types";
import { formatNumber } from "@/lib/admin/format";
import { cn } from "@/lib/utils";
import { DASHBOARD_CARD_CLASS, SKELETON_BLOCK_CLASS } from "./shared";

type MetricTone =
  | "plain"
  | "green"
  | "amber"
  | "rose"
  | "dark"
  | "cream"
  | "feature";

type MetricCardProps = {
  label: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  tone: MetricTone;
  href?: string;
  badge?: string;
  footer?: ReactNode;
};

const METRIC_TONES: Record<
  MetricTone,
  { card: string; icon: string; label: string; caption: string; value: string }
> = {
  plain: {
    card: "border-console-line bg-white hover:border-brand-green/30",
    icon: "bg-console-soft text-brand-green",
    label: "text-console-muted",
    caption: "text-console-muted",
    value: "text-brand-ink",
  },
  green: {
    card: "border-brand-green/20 bg-brand-green-soft/45 hover:border-brand-green/40",
    icon: "bg-white text-brand-green shadow-xs",
    label: "text-brand-green-dark",
    caption: "text-[#4f6a57]",
    value: "text-brand-green-dark",
  },
  amber: {
    card: "border-[#f2dda6] bg-brand-yellow-soft/45 hover:border-[#e5c46f]",
    icon: "bg-white text-[#b45309] shadow-xs",
    label: "text-[#92400e]",
    caption: "text-[#8a6a2f]",
    value: "text-[#92400e]",
  },
  rose: {
    card: "border-red-200/80 bg-red-50/60 hover:border-red-300",
    icon: "bg-white text-red-600 shadow-xs",
    label: "text-red-800",
    caption: "text-red-700/80",
    value: "text-red-800",
  },
  dark: {
    card: "border-brand-green-dark bg-brand-green-dark text-white hover:bg-[#145328]",
    icon: "bg-white/15 text-brand-green-soft",
    label: "text-brand-green-soft/90",
    caption: "text-brand-green-soft/75",
    value: "text-white",
  },
  cream: {
    card: "border-[#ecdfc6] bg-brand-cream hover:border-[#dfcaa5]",
    icon: "bg-white text-[#9a3412] shadow-xs",
    label: "text-[#7c4a1d]",
    caption: "text-[#8a6a2f]",
    value: "text-brand-ink",
  },
  feature: {
    card: "border-brand-green/35 bg-white shadow-[0_12px_28px_-20px_rgba(21,128,61,0.55)] hover:border-brand-green/55",
    icon: "bg-brand-green text-white",
    label: "text-brand-green-dark",
    caption: "text-console-muted",
    value: "text-brand-green-dark",
  },
};

export function MetricCard({
  label,
  value,
  caption,
  icon: Icon,
  tone,
  href,
  badge,
  footer,
}: MetricCardProps) {
  const styles = METRIC_TONES[tone];
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105",
            styles.icon,
          )}
        >
          <Icon className="size-5" />
        </span>
        {badge ? (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase",
              tone === "dark"
                ? "bg-white/15 text-brand-green-soft"
                : "bg-console-soft text-console-muted",
            )}
          >
            {badge}
          </span>
        ) : href ? (
          <ArrowUpRightIcon
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
              tone === "dark" ? "text-brand-green-soft/80" : "text-console-muted",
            )}
          />
        ) : null}
      </div>

      <div className="mt-4">
        <p className={cn("text-xs font-bold tracking-wide uppercase", styles.label)}>
          {label}
        </p>
        <p
          className={cn(
            "mt-1 text-3xl font-extrabold tracking-tight tabular-nums",
            styles.value,
          )}
        >
          {value}
        </p>
        <p className={cn("mt-1 text-xs leading-5", styles.caption)}>{caption}</p>
      </div>

      {footer ? <div className="mt-4">{footer}</div> : null}
    </>
  );

  const className = cn(
    "group relative flex min-h-44 flex-col overflow-hidden rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-22px_rgba(20,38,28,0.45)]",
    styles.card,
  );

  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

export function MetricSkeleton({ accent }: { accent?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-44 flex-col rounded-2xl border border-console-line bg-white p-5"
    >
      <div className={cn("size-10 rounded-xl", SKELETON_BLOCK_CLASS)} />
      <div className={cn("mt-4 h-3 w-24 rounded-full", SKELETON_BLOCK_CLASS)} />
      <div className={cn("mt-3 h-8 w-16 rounded-lg", SKELETON_BLOCK_CLASS)} />
      <div className={cn("mt-3 h-3 w-32 rounded-full", SKELETON_BLOCK_CLASS)} />
      {accent ? (
        <div className={cn("mt-5 h-1.5 w-full rounded-full", SKELETON_BLOCK_CLASS)} />
      ) : null}
    </div>
  );
}

export function StockHealthPanel({
  totals,
}: {
  totals: StoreManagerSummary["totals"];
}) {
  const { totalProducts, availableProducts, lowStockProducts, outOfStockProducts } =
    totals;
  const share = (value: number) =>
    totalProducts > 0 ? Math.round((value / totalProducts) * 100) : 0;

  const segments = [
    {
      label: "Available",
      count: availableProducts,
      color: "bg-brand-green",
      dot: "bg-brand-green",
    },
    {
      label: "Low stock",
      count: lowStockProducts,
      color: "bg-[#f59e0b]",
      dot: "bg-[#f59e0b]",
    },
    {
      label: "Out of stock",
      count: outOfStockProducts,
      color: "bg-red-500",
      dot: "bg-red-500",
    },
  ];

  return (
    <section className={cn(DASHBOARD_CARD_CLASS, "p-5")}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold tracking-tight text-brand-ink">
            Stock health
          </h3>
          <p className="mt-0.5 text-xs text-console-muted">
            Distribution across your active catalog
          </p>
        </div>
        <BoxesIcon aria-hidden="true" className="size-4.5 text-brand-green" />
      </div>

      {totalProducts > 0 ? (
        <>
          <div
            role="img"
            aria-label={`Stock health: ${availableProducts} available, ${lowStockProducts} low stock, ${outOfStockProducts} out of stock`}
            className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-console-soft"
          >
            {segments.map((segment) => (
              <div
                key={segment.label}
                className={cn("h-full transition-all duration-300", segment.color)}
                style={{ width: `${share(segment.count)}%` }}
              />
            ))}
          </div>

          <ul className="mt-5 space-y-3">
            {segments.map((segment) => (
              <li
                key={segment.label}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <span className="flex items-center gap-2 font-semibold text-[#4c5d52]">
                  <span
                    aria-hidden="true"
                    className={cn("size-2 rounded-full", segment.dot)}
                  />
                  {segment.label}
                </span>
                <span className="font-bold tabular-nums text-brand-ink">
                  {formatNumber(segment.count)}
                  <span className="ml-1.5 font-medium text-console-muted">
                    ({share(segment.count)}%)
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-5 rounded-xl bg-console-soft px-3 py-4 text-xs text-console-muted">
          No products in your catalog yet.
        </p>
      )}
    </section>
  );
}
