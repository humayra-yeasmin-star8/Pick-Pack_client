"use client";

import * as React from "react";
import { CheckIcon, XIcon } from "lucide-react";

import { Spinner } from "@/components/common/skeletons";
import { cn } from "@/lib/utils";

type ConfirmActionButtonProps = {
  label: string;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
  tone?: "danger" | "success" | "neutral";
  disabled?: boolean;
  className?: string;
};

const TONE_CLASSES = {
  danger:
    "border-red-200 bg-red-50 text-red-700 hover:bg-red-100",
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
  neutral:
    "border-brand-border bg-white text-brand-ink hover:bg-[#f7f3e8]",
} as const;

export function ConfirmActionButton({
  label,
  confirmLabel = "Confirm",
  onConfirm,
  tone = "neutral",
  disabled = false,
  className,
}: ConfirmActionButtonProps) {
  const [isConfirming, setIsConfirming] = React.useState(false);
  const [isBusy, setIsBusy] = React.useState(false);

  React.useEffect(() => {
    if (!isConfirming) return;
    const timer = window.setTimeout(() => setIsConfirming(false), 5000);
    return () => window.clearTimeout(timer);
  }, [isConfirming]);

  if (!isConfirming) {
    return (
      <button
        type="button"
        disabled={disabled || isBusy}
        onClick={() => setIsConfirming(true)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50",
          TONE_CLASSES[tone],
          className,
        )}
      >
        {label}
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <button
        type="button"
        disabled={isBusy}
        onClick={async () => {
          setIsBusy(true);
          try {
            await onConfirm();
          } finally {
            setIsBusy(false);
            setIsConfirming(false);
          }
        }}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition disabled:opacity-50",
          TONE_CLASSES[tone],
        )}
      >
        {isBusy ? <Spinner className="size-3.5" /> : <CheckIcon className="size-3.5" />}
        {isBusy ? "Working…" : confirmLabel}
      </button>
      <button
        type="button"
        disabled={isBusy}
        onClick={() => setIsConfirming(false)}
        aria-label="Cancel"
        className="rounded-full border border-brand-border bg-white p-1.5 text-[#8a978e] transition hover:bg-[#f7f3e8] hover:text-brand-ink"
      >
        <XIcon className="size-3.5" />
      </button>
    </span>
  );
}
