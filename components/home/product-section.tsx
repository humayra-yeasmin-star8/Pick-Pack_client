import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { ProductCard } from "@/components/home/product-card";
import type { HomepageProduct } from "@/lib/homepage/types";
import { cn } from "@/lib/utils";

type ProductSectionVariant = "default" | "fresh" | "deals";

type ProductSectionProps = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  products: HomepageProduct[];
  viewAllHref: string;
  variant?: ProductSectionVariant;
};

export function ProductSection({
  id,
  eyebrow,
  title,
  description,
  products,
  viewAllHref,
  variant = "default",
}: ProductSectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "py-16 sm:py-20",
        variant === "default" && "bg-white",
        variant === "fresh" && "bg-brand-green-soft/40",
        variant === "deals" && "bg-brand-orange-soft/35"
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p
              className={cn(
                "text-xs font-bold tracking-[0.18em] uppercase",
                variant === "deals" ? "text-brand-orange" : "text-brand-green"
              )}
            >
              {eyebrow}
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
              {title}
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">{description}</p>
          </div>
          <Link
            href={viewAllHref}
            className={cn(
              "inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200",
              variant === "deals"
                ? "bg-white text-brand-orange shadow-sm hover:bg-brand-orange hover:text-white"
                : "bg-white text-brand-green shadow-sm hover:bg-brand-green hover:text-white"
            )}
          >
            View all
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-brand-border bg-white/70 px-6 py-12 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              No products to show right now. Please check back soon.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
