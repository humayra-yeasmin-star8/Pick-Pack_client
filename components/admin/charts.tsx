import { cn } from "@/lib/utils";

import { humanize, statusTone } from "@/lib/admin/format";

export type BarChartDatum = {
  label: string;
  value: number;
  hint?: string;
};

type BarChartProps = {
  data: BarChartDatum[];
  formatValue?: (value: number) => string;
  ariaLabel: string;
  className?: string;
};

export function BarChart({
  data,
  formatValue = (value) => String(value),
  ariaLabel,
  className,
}: BarChartProps) {
  const max = Math.max(1, ...data.map((datum) => datum.value));

  return (
    <figure aria-label={ariaLabel} className={cn("min-w-0", className)}>
      <div className="flex h-48 items-end gap-2 sm:gap-3">
        {data.map((datum) => (
          <div
            key={datum.label}
            className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
          >
            <span className="text-[10px] font-bold text-[#6b7a70] opacity-0 transition group-hover:opacity-100">
              {formatValue(datum.value)}
            </span>
            <div
              role="img"
              aria-label={`${datum.label}: ${formatValue(datum.value)}`}
              title={datum.hint ?? `${datum.label}: ${formatValue(datum.value)}`}
              style={{
                height: `${Math.max(datum.value > 0 ? 6 : 2, (datum.value / max) * 100)}%`,
              }}
              className={cn(
                "w-full rounded-t-lg transition-all duration-300",
                datum.value > 0
                  ? "bg-gradient-to-t from-brand-green to-[#84cc16] group-hover:from-brand-green-dark"
                  : "bg-[#eee7d8]",
              )}
            />
            <span className="w-full truncate text-center text-[10px] font-semibold text-[#7a877e]">
              {datum.label}
            </span>
          </div>
        ))}
      </div>
    </figure>
  );
}

const TONE_BAR_CLASSES = {
  success: "bg-emerald-500",
  danger: "bg-red-500",
  warning: "bg-amber-500",
  info: "bg-sky-500",
  neutral: "bg-[#9aa79e]",
} as const;

export function StatusBreakdown({
  data,
  ariaLabel,
}: {
  data: Array<{ status: string; count: number }>;
  ariaLabel: string;
}) {
  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-[#6b7a70]">
        No order status data yet.
      </p>
    );
  }

  const max = Math.max(1, ...data.map((datum) => datum.count));

  return (
    <ul aria-label={ariaLabel} className="flex flex-col gap-3">
      {data.map((datum) => {
        const tone = statusTone(datum.status);
        return (
          <li key={datum.status} className="grid grid-cols-[minmax(0,7rem)_1fr_auto] items-center gap-3">
            <span className="truncate text-xs font-semibold text-brand-ink">
              {humanize(datum.status)}
            </span>
            <span className="h-2 overflow-hidden rounded-full bg-[#f2eddf]">
              <span
                className={cn(
                  "block h-full rounded-full",
                  TONE_BAR_CLASSES[tone],
                )}
                style={{ width: `${Math.max(4, (datum.count / max) * 100)}%` }}
              />
            </span>
            <span className="text-xs font-bold text-[#5b6b60]">
              {datum.count}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
