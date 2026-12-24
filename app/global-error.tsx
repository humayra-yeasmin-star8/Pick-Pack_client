"use client"

import "./globals.css"
import { StatusPage } from "@/components/common/status-page"
import { PRIMARY_BUTTON } from "@/components/customer/page-shell"

/** Only used when the site layout itself fails, so it brings its own page. */
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-svh flex-col">
        <title>Something went wrong | Pick&Pack</title>
        <StatusPage
          code="Oops"
          title="Something went wrong"
          description="The site couldn't load. Try again in a moment."
        >
          <button
            type="button"
            onClick={() => retry()}
            className={PRIMARY_BUTTON}
          >
            Try again
          </button>
        </StatusPage>
      </body>
    </html>
  )
}
