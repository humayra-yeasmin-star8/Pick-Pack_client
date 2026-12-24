import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: "green" | "lime" | "cream" | "orange";
  className?: string;
};

const TONE_CLASSES = {
  green: "bg-brand-green-soft text-brand-green",
  lime: "bg-[#ecfccb] text-[#4d7c0f]",
  cream: "bg-[#f7f3e8] text-[#8a6a2f]",
  orange: "bg-brand-orange-soft text-brand-orange-ink",
} as const;

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "green",
  className,
}: StatCardProps) {
  return (
    <article
      className={cn(
        "group relative min-w-0 overflow-hidden rounded-2xl border border-brand-border bg-white p-5 shadow-[0_1px_2px_rgba(20,38,28,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(20,38,28,0.08)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold tracking-[0.12em] text-[#7a877e] uppercase">
            {label}
          </p>
          <p className="mt-2 truncate text-2xl font-extrabold tracking-tight text-brand-ink">
            {value}
          </p>
        </div>
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            TONE_CLASSES[tone],
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
      {hint ? (
        <p className="mt-2 text-xs leading-5 text-[#6b7a70]">{hint}</p>
      ) : null}
    </article>
  );
}
