/** Shared layout for the 404 and error pages. */
export function StatusPage({
  code,
  title,
  description,
  children,
}: {
  code: string
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="flex min-h-[60vh] flex-1 flex-col items-center justify-center bg-brand-cream/40 px-4 py-16 text-center">
      <p className="text-7xl font-extrabold tracking-tight text-brand-green sm:text-8xl">
        {code}
      </p>
      <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">
        {title}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
        {description}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">{children}</div>
    </section>
  )
}

export const SECONDARY_BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-full border border-brand-border bg-white px-5 py-2.5 text-sm font-semibold text-brand-ink transition-colors outline-none hover:border-brand-green/30 hover:bg-brand-green-soft hover:text-brand-green focus-visible:ring-3 focus-visible:ring-ring/50"
