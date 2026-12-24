"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRightIcon, BotIcon, ChevronLeftIcon, ChevronRightIcon, SparklesIcon, TruckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { HeroBanner } from "@/lib/homepage/types";
import { cn } from "@/lib/utils";

type HeroSectionProps = {
  banners: HeroBanner[];
};

const AUTO_SLIDE_MS = 5000;

export function HeroSection({ banners }: HeroSectionProps) {
  const slides = banners.length > 0 ? banners : [];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(id);
  }, [slides.length, paused]);

  useEffect(() => {
    if (active >= slides.length) setActive(0);
  }, [active, slides.length]);

  if (slides.length === 0) {
    return (
      <section className="bg-brand-cream">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-brand-border bg-white p-10 text-center">
            <p className="text-sm font-semibold text-muted-foreground">
              Fresh groceries are on the way. Check back soon.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const banner = slides[Math.min(active, slides.length - 1)]!;

  const goTo = (index: number) => setActive((index + slides.length) % slides.length);

  return (
    <section
      className="relative overflow-hidden bg-brand-cream"
      aria-roledescription="carousel"
      aria-label="PickAndPack highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 size-72 rounded-full bg-brand-yellow-neon/20 blur-3xl sm:size-96" />
        <div className="absolute top-1/3 -right-16 size-72 rounded-full bg-brand-green/10 blur-3xl sm:size-96" />
        <div className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(circle_at_1px_1px,#d7ccb5_1px,transparent_0)] [background-size:28px_28px]" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-20">
        <div className="max-w-xl">
          <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">
            PickAndPack grocery service
          </p>

          <div key={banner.id} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-green/15 bg-white/80 px-4 py-1.5 text-xs font-bold tracking-[0.14em] text-brand-green uppercase shadow-sm backdrop-blur">
                <SparklesIcon className="size-3.5 text-brand-orange" aria-hidden="true" />
                {banner.badge}
              </span>
              <Link
                href="/ai-assistant"
                className="inline-flex items-center gap-2 rounded-full border border-brand-green bg-brand-green px-4 py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-brand-green-dark focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <BotIcon className="size-4" aria-hidden="true" />
                Ask AI Assistant
              </Link>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-balance text-brand-ink sm:text-5xl lg:text-6xl">
              {banner.title}
            </h1>

            <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
              {banner.description}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button
              nativeButton={false}
              render={<Link href={banner.ctaHref} />}
              size="lg"
              className="h-12 rounded-full px-7 text-sm font-bold shadow-lg shadow-brand-green/20 transition-transform duration-200 hover:-translate-y-0.5"
            >
              {banner.ctaLabel}
              <ArrowRightIcon className="size-4" data-icon="inline-end" aria-hidden="true" />
            </Button>
            <Link
              href="#how-it-works"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-ink underline-offset-4 transition-colors hover:text-brand-green hover:underline"
            >
              How PickAndPack works
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-brand-green-soft text-brand-green">
                <TruckIcon className="size-4" aria-hidden="true" />
              </span>
              <span className="font-medium text-brand-ink/80">Fast home delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-brand-orange-soft text-brand-orange">
                <SparklesIcon className="size-4" aria-hidden="true" />
              </span>
              <span className="font-medium text-brand-ink/80">Freshness guaranteed</span>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              className="inline-flex size-10 items-center justify-center rounded-full border border-brand-border bg-white text-brand-ink shadow-sm transition-colors hover:bg-brand-green hover:text-white focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              aria-label="Previous slide"
            >
              <ChevronLeftIcon className="size-5" />
            </button>
            <div className="flex items-center gap-2" aria-label="Slide navigation">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={index === active ? "true" : undefined}
                  className={cn(
                    "h-2.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    index === active ? "w-8 bg-brand-green" : "w-2.5 bg-brand-green/25 hover:bg-brand-green/45"
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              className="inline-flex size-10 items-center justify-center rounded-full border border-brand-border bg-white text-brand-ink shadow-sm transition-colors hover:bg-brand-green hover:text-white focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              aria-label="Next slide"
            >
              <ChevronRightIcon className="size-5" />
            </button>
            <span className="ml-2 text-xs font-medium text-muted-foreground">
              {active + 1} / {slides.length}
            </span>
          </div>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-brand-border/60 bg-white shadow-2xl shadow-brand-green/10 sm:aspect-[5/4] lg:aspect-[4/5]">
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                className={cn(
                  "absolute inset-0 transition-opacity duration-700 ease-out",
                  index === active ? "opacity-100" : "opacity-0"
                )}
                aria-hidden={index !== active}
              >
                <Image
                  src={slide.imageUrl}
                  alt={slide.title}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className={cn(
                    "object-cover transition-transform duration-[6000ms] ease-out",
                    index === active ? "scale-105" : "scale-100"
                  )}
                />
              </div>
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/25 via-transparent to-transparent" />
          </div>

          <div className="absolute -bottom-5 -left-3 rounded-2xl border border-brand-border bg-white/95 px-5 py-4 shadow-xl backdrop-blur sm:-left-6 sm:px-6">
            <p className="text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">
              Trusted by shoppers
            </p>
            <p className="mt-1 text-2xl font-extrabold text-brand-green">
              1,000+ <span className="text-base font-semibold text-brand-ink/70">happy orders</span>
            </p>
          </div>

          <div className="absolute -top-4 -right-2 rounded-2xl bg-brand-orange px-4 py-3 text-white shadow-lg shadow-brand-orange/25 sm:-right-4 sm:px-5">
            <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-white/85">PickAndPack</p>
            <p className="text-lg font-extrabold">Fresh every day</p>
          </div>
        </div>
      </div>
    </section>
  );
}
