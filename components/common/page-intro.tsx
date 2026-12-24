/** The white title card at the top of the public pages. */
export function PageIntro({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description: string
  children?: React.ReactNode
}) {
  return (
    <div className="rounded-3xl border border-brand-border/70 bg-white p-6 shadow-sm sm:p-8">
      <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">
        {eyebrow}
      </p>
      <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            {description}
          </p>
        </div>
        {children}
      </div>
    </div>
  )
}

export function PublicPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 bg-brand-cream/40">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {children}
      </div>
    </div>
  )
}
