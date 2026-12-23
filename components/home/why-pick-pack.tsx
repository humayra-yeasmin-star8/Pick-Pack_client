import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import {
  BadgeCheckIcon,
  BadgePercentIcon,
  LeafIcon,
  ShieldCheckIcon,
  StoreIcon,
  TagIcon,
  TruckIcon,
} from "lucide-react";
import type { HomepageTrustItem } from "@/lib/homepage/types";
import { cn } from "@/lib/utils";

type WhyPickPackProps = {
  items: HomepageTrustItem[];
};

type VisualConfig = {
  icon: LucideIcon;
  eyebrow: string;
  imageUrl?: string;
  className: string;
  iconWrapClassName: string;
  eyebrowClassName: string;
  titleClassName: string;
  descriptionClassName: string;
  accent: "fresh" | "price" | "delivery" | "secure";
};

const visualByIcon: Record<HomepageTrustItem["icon"], VisualConfig> = {
  fresh: {
    icon: LeafIcon,
    eyebrow: "Picked with care",
    imageUrl:
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=1600&q=80",
    className: "bg-brand-green-dark text-white ring-1 ring-white/10",
    iconWrapClassName: "bg-brand-yellow-neon text-brand-ink shadow-lg shadow-black/10",
    eyebrowClassName: "text-brand-yellow-neon",
    titleClassName: "text-white",
    descriptionClassName: "text-white/78",
    accent: "fresh",
  },
  local: {
    icon: StoreIcon,
    eyebrow: "Local & affordable",
    className: "bg-brand-yellow-soft text-brand-ink ring-1 ring-brand-yellow/40",
    iconWrapClassName: "bg-brand-orange text-white shadow-md shadow-brand-orange/20",
    eyebrowClassName: "text-brand-orange-ink",
    titleClassName: "text-brand-ink",
    descriptionClassName: "text-brand-ink/72",
    accent: "price",
  },
  delivery: {
    icon: TruckIcon,
    eyebrow: "Right to your door",
    className: "bg-brand-green text-white ring-1 ring-brand-green-dark/20",
    iconWrapClassName: "bg-white/15 text-brand-yellow-neon ring-1 ring-white/20",
    eyebrowClassName: "text-brand-yellow-soft",
    titleClassName: "text-white",
    descriptionClassName: "text-white/78",
    accent: "delivery",
  },
  secure: {
    icon: ShieldCheckIcon,
    eyebrow: "Pay with confidence",
    className: "bg-white text-brand-ink ring-1 ring-brand-border",
    iconWrapClassName: "bg-brand-green-soft text-brand-green ring-1 ring-brand-green/10",
    eyebrowClassName: "text-brand-green",
    titleClassName: "text-brand-ink",
    descriptionClassName: "text-muted-foreground",
    accent: "secure",
  },
  support: {
    icon: BadgeCheckIcon,
    eyebrow: "Here for you",
    className: "bg-brand-cream text-brand-ink ring-1 ring-brand-border",
    iconWrapClassName: "bg-brand-orange-soft text-brand-orange",
    eyebrowClassName: "text-brand-orange",
    titleClassName: "text-brand-ink",
    descriptionClassName: "text-muted-foreground",
    accent: "secure",
  },
};

function getVisual(item: HomepageTrustItem, index: number): VisualConfig {
  const base = visualByIcon[item.icon] ?? visualByIcon.support;
  // Give repeated icon types a distinct accent so 5+ items still look varied.
  if (item.icon === "local" && index > 2) {
    return { ...base, icon: TagIcon, eyebrow: "Great deals", accent: "price" };
  }
  if (item.icon === "local" && index > 0) {
    return { ...base, icon: BadgePercentIcon, eyebrow: "Save every day" };
  }
  return base;
}

function FeatureIllustration({ accent }: { accent: VisualConfig["accent"] }) {
  if (accent === "price") {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-6 -bottom-8 text-[9rem] leading-none font-black text-brand-orange/10 select-none sm:text-[11rem]">৳</div>
        <div className="absolute top-4 right-4 rounded-full border border-brand-orange/20 bg-white/70 px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-brand-orange uppercase shadow-sm backdrop-blur">Best value</div>
        <div className="absolute right-5 bottom-5 flex items-end gap-1.5">
          {[28, 44, 34, 58, 46].map((h, i) => (
            <span key={i} className="w-2.5 rounded-full bg-brand-orange/20" style={{ height: `${h}px` }} />
          ))}
        </div>
      </div>
    );
  }

  if (accent === "delivery") {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg className="absolute -right-4 -bottom-2 h-44 w-56 text-white/10 sm:h-52 sm:w-72" viewBox="0 0 280 200" fill="none">
          <path d="M10 170 C 60 170, 70 120, 120 110 S 200 60, 250 30" stroke="currentColor" strokeWidth="3" strokeDasharray="10 10" strokeLinecap="round" />
          <circle cx="250" cy="30" r="10" fill="currentColor" />
          <circle cx="250" cy="30" r="22" stroke="currentColor" strokeWidth="2" />
          <circle cx="120" cy="110" r="5" fill="currentColor" />
          <circle cx="10" cy="170" r="5" fill="currentColor" />
          <path d="M236 30 L248 36 L262 20" stroke="#E6FF00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="absolute top-4 right-4 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-brand-yellow-neon uppercase ring-1 ring-white/15">On time</div>
      </div>
    );
  }

  if (accent === "secure") {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-10 -bottom-10 size-40 rounded-full bg-brand-green/5" />
        <div className="absolute -right-2 -bottom-2 size-24 rounded-full bg-brand-orange/5" />
        <div className="absolute right-4 bottom-4 w-36 rounded-xl border border-brand-border bg-brand-cream/80 p-3 shadow-sm backdrop-blur-sm sm:w-40">
          <div className="flex items-center justify-between">
            <div className="h-2 w-10 rounded-full bg-brand-green/20" />
            <div className="size-5 rounded-full bg-brand-orange/15" />
          </div>
          <div className="mt-4 flex gap-1.5">
            <span className="h-1.5 w-6 rounded-full bg-brand-ink/10" />
            <span className="h-1.5 w-6 rounded-full bg-brand-ink/10" />
            <span className="h-1.5 w-6 rounded-full bg-brand-ink/10" />
            <span className="h-1.5 w-6 rounded-full bg-brand-green/30" />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[9px] font-bold tracking-[0.12em] text-muted-foreground uppercase">Secure pay</span>
            <span className="inline-flex size-5 items-center justify-center rounded-full bg-brand-green-soft text-brand-green">
              <ShieldCheckIcon className="size-3" />
            </span>
          </div>
        </div>
        <div className="absolute top-4 right-4 rounded-full border border-brand-green/15 bg-brand-green-soft px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-brand-green uppercase">Protected</div>
      </div>
    );
  }

  return null;
}

function BentoCard({ item, featured = false, index }: { item: HomepageTrustItem; featured?: boolean; index: number }) {
  const visual = getVisual(item, index);
  const Icon = visual.icon;

  return (
    <article
      className={cn(
        "group relative isolate overflow-hidden rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-7",
        visual.className,
        featured ? "min-h-[340px] sm:min-h-[400px] lg:min-h-full" : "min-h-[220px] sm:min-h-[240px]"
      )}
    >
      {featured && visual.imageUrl ? (
        <>
          <Image
            src={visual.imageUrl}
            alt="Fresh fruits and vegetables"
            fill
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/85 via-brand-green-dark/45 to-brand-ink/10" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-green-dark/40 via-transparent to-transparent" />
        </>
      ) : null}

      {!featured ? <FeatureIllustration accent={visual.accent} /> : null}

      <div className={cn("relative flex h-full flex-col", featured ? "justify-end" : "justify-between")}>
        <div className={cn("flex items-start justify-between gap-4", featured ? "mb-auto" : "")}>
          <span
            className={cn(
              "inline-flex size-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 sm:size-13",
              visual.iconWrapClassName
            )}
          >
            <Icon className="size-6" aria-hidden="true" />
          </span>
          {!featured ? (
            <span className={cn("mt-1 text-[10px] font-bold tracking-[0.18em] uppercase sm:text-[11px]", visual.eyebrowClassName)}>
              {visual.eyebrow}
            </span>
          ) : null}
        </div>

        <div className={cn(featured ? "mt-10 max-w-md" : "relative mt-10 max-w-[16rem] pr-8")}>
          {featured ? (
            <p className={cn("text-[11px] font-bold tracking-[0.2em] uppercase", visual.eyebrowClassName)}>
              {visual.eyebrow}
            </p>
          ) : null}
          <h3
            className={cn(
              "font-extrabold tracking-tight text-balance",
              featured ? "mt-3 text-3xl leading-tight sm:text-4xl lg:text-[2.75rem]" : "text-xl leading-snug sm:text-2xl",
              visual.titleClassName
            )}
          >
            {item.title}
          </h3>
          <p
            className={cn(
              "mt-3 leading-7",
              featured ? "max-w-sm text-sm text-white/80 sm:text-base" : "text-sm",
              visual.descriptionClassName
            )}
          >
            {item.description}
          </p>

          {featured ? (
            <div className="mt-6 flex flex-wrap gap-2">
              {["Farm-fresh", "Handpicked", "Quality checked"].map((tag) => (
                <span key={tag} className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/90 backdrop-blur-sm">
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function WhyPickPack({ items }: WhyPickPackProps) {
  // Keep the bento composition stable: the "fresh/quality" benefit is the hero block.
  const fresh = items.find((item) => item.icon === "fresh") ?? items[0];
  const rest = items.filter((item) => item.id !== fresh?.id);

  return (
    <section className="relative overflow-hidden bg-brand-cream py-16 sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 left-1/2 h-72 w-[48rem] -translate-x-1/2 rounded-full bg-brand-green/5 blur-3xl" />
        <div className="absolute -bottom-20 -left-16 size-72 rounded-full bg-brand-orange/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">
            <span className="h-px w-8 bg-brand-orange/60" />
            Why Pick&Pack
          </p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-balance text-brand-ink sm:text-4xl lg:text-5xl">
            Good food, <span className="text-brand-green">good feeling.</span>
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
            We make everyday grocery shopping feel fresh, fair, and effortless &mdash; from local stores to your kitchen.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-brand-border bg-white/70 px-6 py-14 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              Fresh, affordable, fast, and secure &mdash; that&apos;s the Pick&Pack promise.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[minmax(180px,auto)]">
            {fresh ? (
              <div className="md:col-span-2 lg:col-span-7 lg:row-span-2">
                <BentoCard item={fresh} featured index={0} />
              </div>
            ) : null}

            {rest.map((item, idx) => {
              const position = idx;
              const isWide = position === 2 || (rest.length === 4 && position === 3);
              // Layout: [0]=right top, [1]=right bottom, [2]=full width, [3]=full width (for 5 items)
              const spanClass =
                rest.length <= 2
                  ? "lg:col-span-5"
                  : position === 0 || position === 1
                    ? "lg:col-span-5"
                    : isWide
                      ? "md:col-span-2 lg:col-span-6"
                      : "lg:col-span-6";

              return (
                <div key={item.id} className={spanClass}>
                  <BentoCard item={item} index={idx + 1} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
