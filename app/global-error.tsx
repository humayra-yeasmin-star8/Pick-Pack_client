"use client"

import "./globals.css"
import { SECONDARY_BUTTON, StatusPage } from "@/components/common/status-page"
import { PRIMARY_BUTTON } from "@/components/customer/page-shell"

/** Only used when the site layout itself fails, so it brings its own page. */
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en">
      {/* The site font comes from the layout, so use the device's own here. */}
      <body
        className="flex min-h-svh flex-col"
        style={{ fontFamily: "system-ui, sans-serif" }}
      >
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
          {/* A full page load, because the site itself has stopped working. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className={SECONDARY_BUTTON}>
            Go to home page
          </a>
        </StatusPage>
      </body>
    </html>
  )
}
