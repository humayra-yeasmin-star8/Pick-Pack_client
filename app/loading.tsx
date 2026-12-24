import { LogoImage } from "@/components/layout/navbar-brand"

/** Shown while the site opens for the first time. */
export default function Loading() {
  return (
    <div
      role="status"
      className="flex min-h-[75vh] flex-1 flex-col items-center justify-center gap-6 bg-brand-cream/40 px-4 py-16 text-center"
    >
      <span className="relative size-24 overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-brand-green/15">
        <LogoImage />
      </span>
      <div>
        <p className="text-2xl font-extrabold tracking-tight text-brand-ink">
          Pick<span className="text-brand-orange">&amp;</span>
          <span className="text-brand-green">Pack</span>
        </p>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Getting your fresh groceries ready...
        </p>
      </div>
      <span
        aria-hidden="true"
        className="block h-1.5 w-48 overflow-hidden rounded-full bg-brand-green/15"
      >
        <span className="block h-full w-2/5 animate-[loading-bar_1.3s_ease-in-out_infinite] rounded-full bg-brand-green motion-reduce:w-full motion-reduce:animate-none" />
      </span>
    </div>
  )
}
