import type { LucideIcon } from "lucide-react";
import {
  BadgeCheckIcon,
  HeartHandshakeIcon,
  LeafIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "lucide-react";
import type { HomepageTrustItem } from "@/lib/homepage/types";

const iconMap: Record<HomepageTrustItem["icon"], LucideIcon> = {
  fresh: LeafIcon,
  delivery: TruckIcon,
  secure: ShieldCheckIcon,
  local: HeartHandshakeIcon,
  support: BadgeCheckIcon,
};

type WhyPickPackProps = {
  items: HomepageTrustItem[];
};

export function WhyPickPack({ items }: WhyPickPackProps) {
  return (
    <section className="bg-brand-green-dark py-16 text-white sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-brand-yellow-neon uppercase">
            The Pick&Pack promise
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Why Pick&Pack
          </h2>
          <p className="mt-4 text-base leading-7 text-white/75">
            More than a grocery app. We bring the care of your local market to your doorstep.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-white/15 bg-white/5 px-6 py-12 text-center">
            <p className="text-sm font-medium text-white/75">
              Our promise is simple: fresh, fast, and caring service.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {items.map((item) => {
              const Icon = iconMap[item.icon] ?? LeafIcon;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-colors duration-200 hover:bg-white/10"
                >
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-yellow-neon/15 text-brand-yellow-neon">
                    <Icon className="size-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-base font-bold leading-snug text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-white/72">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
