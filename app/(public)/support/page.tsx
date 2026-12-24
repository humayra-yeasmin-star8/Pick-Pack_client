import type { Metadata } from "next"
import Link from "next/link"
import { ChevronDownIcon, MailIcon } from "lucide-react"

import { PageIntro, PublicPage } from "@/components/common/page-intro"
import { CARD, PRIMARY_BUTTON } from "@/components/customer/page-shell"
import { SUPPORT_EMAIL } from "@/lib/navigation"

export const metadata: Metadata = {
  title: "Support",
  description: "Help with orders, delivery, payment and store accounts.",
}

/** The ids are linked from the footer. */
const TOPICS = [
  {
    id: "ordering",
    title: "Ordering",
    questions: [
      {
        question: "How do I place an order?",
        answer:
          "Log in as a customer, add products to your cart, then go to checkout. Enter your delivery address, check the total and place the order.",
      },
      {
        question: "Can I buy from two stores in one order?",
        answer:
          "No. Each cart holds products from one store, because every store packs and delivers its own orders. Finish one order, then start the next.",
      },
      {
        question: "Can I cancel an order?",
        answer:
          "Orders can't be cancelled from your account, so please check your cart before you place one. If something is out of stock, the store may cancel the order.",
      },
    ],
  },
  {
    id: "delivery",
    title: "Delivery and payment",
    questions: [
      {
        question: "How much is delivery?",
        answer:
          "Checkout shows the delivery charge and the full total before you place the order.",
      },
      {
        question: "How do I follow my order?",
        answer:
          "Open My orders and choose the order. It shows each step, from placed to confirmed, packing, out for delivery and delivered.",
      },
      {
        question: "How do I pay?",
        answer:
          "Pay in cash when your order arrives, or choose Pay online at checkout to use SSLCommerz. If an online payment fails, open the order and choose Pay now.",
      },
    ],
  },
  {
    id: "accounts",
    title: "Accounts and stores",
    questions: [
      {
        question: "How do I change my address or phone number?",
        answer:
          "Open your profile and save the new details. Checkout fills them in for you next time.",
      },
      {
        question: "How do I sell on Pick&Pack?",
        answer:
          "Register as a store manager and set up your store. An admin reviews it, and you can add products once it is approved.",
      },
    ],
  },
] as const

export default function SupportPage() {
  return (
    <PublicPage>
      <PageIntro
        eyebrow="Help"
        title="Support"
        description="Answers to common questions about orders, delivery, payment and accounts."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="space-y-6">
          {TOPICS.map((topic) => (
            <section
              key={topic.id}
              id={topic.id}
              aria-labelledby={`${topic.id}-title`}
              className={`${CARD} scroll-mt-40`}
            >
              <h2
                id={`${topic.id}-title`}
                className="text-lg font-extrabold text-brand-ink"
              >
                {topic.title}
              </h2>
              <div className="mt-2 divide-y divide-brand-border/70">
                {topic.questions.map(({ question, answer }) => (
                  <details key={question} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-semibold text-brand-ink hover:text-brand-green [&::-webkit-details-marker]:hidden">
                      {question}
                      <ChevronDownIcon
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="pb-4 text-sm leading-6 text-muted-foreground">
                      {answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className={CARD}>
          <h2 className="text-lg font-extrabold text-brand-ink">
            Need help with an order?
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Your order page shows its latest status, items and payment.
          </p>
          <Link href="/orders" className={`mt-4 w-full ${PRIMARY_BUTTON}`}>
            Go to my orders
          </Link>
          {SUPPORT_EMAIL ? (
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="mt-4 flex items-center gap-2 text-sm font-semibold break-all text-brand-green hover:underline"
            >
              <MailIcon className="size-4 shrink-0" aria-hidden="true" />
              {SUPPORT_EMAIL}
            </a>
          ) : null}
        </aside>
      </div>
    </PublicPage>
  )
}
