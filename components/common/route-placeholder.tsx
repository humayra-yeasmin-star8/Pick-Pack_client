import { SparklesIcon } from "lucide-react"

type RoutePlaceholderProps = {
  title: string
  description: string
}

/**
 * Minimal placeholder for navbar destinations whose page is implemented in a
 * later task. Keeps navigation links working without building out those pages.
 */
export function RoutePlaceholder({
  title,
  description,
}: RoutePlaceholderProps) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start gap-3 px-4 py-16 sm:px-6 lg:px-8">
      <span className="inline-flex items-center gap-2 rounded-full bg-brand-yellow-soft px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-brand-ink uppercase">
        <SparklesIcon className="size-3.5 text-brand-orange" aria-hidden="true" />
        Coming soon
      </span>
      <h1 className="text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
        {title}
      </h1>
      <p className="max-w-prose text-sm leading-6 text-muted-foreground sm:text-base">
        {description}
      </p>
    </section>
  )
}
