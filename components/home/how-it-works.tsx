import { ClipboardListIcon, ShoppingBagIcon, TruckIcon } from "lucide-react";

const steps = [
  {
    id: "browse",
    icon: ShoppingBagIcon,
    title: "Browse & choose",
    description:
      "Explore fresh groceries from trusted local stores. Pick the products you love and add them to your cart.",
  },
  {
    id: "order",
    icon: ClipboardListIcon,
    title: "Place your order",
    description:
      "Review your cart, confirm your details, and pay securely with Cash on Delivery or SSLCommerz in BDT.",
  },
  {
    id: "delivery",
    icon: TruckIcon,
    title: "We pick, pack & deliver",
    description:
      "Your local store carefully picks and packs your items, and our delivery brings them fresh to your door.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
              Grocery shopping, made simple
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Pick&Pack (GreenBasket) connects you with trusted neighborhood stores across Bangladesh.
              Order fresh groceries in a few taps and get them picked, packed, and delivered with care.
            </p>
          </div>
          <div className="rounded-2xl border border-brand-border/70 bg-brand-cream/60 p-6">
            <p className="text-sm font-semibold text-brand-ink">Why shoppers love us</p>
            <ul className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              <li className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-brand-green" />Fresh and quality products</li>
              <li className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-brand-green" />Affordable prices in BDT</li>
              <li className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-brand-green" />Fast home delivery</li>
              <li className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-brand-green" />Secure payment system</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.id}
                className="relative rounded-2xl border border-brand-border/70 bg-brand-cream/30 p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-green-soft text-brand-green">
                    <Icon className="size-6" aria-hidden="true" />
                  </div>
                  <span className="text-3xl font-extrabold text-brand-green/15">0{index + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-bold tracking-tight text-brand-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
