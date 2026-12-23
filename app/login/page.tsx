import { Suspense } from "react"

import { LoginForm } from "@/components/auth/login-form"

export default function LoginPage() {
  return (
    <main className="min-h-[calc(100vh-10rem)] bg-[radial-gradient(circle_at_top,#f0fdf4_0%,#fffdf8_45%,#ffffff_100%)] px-4 py-10 sm:py-14">
      <Suspense
        fallback={
          <div className="mx-auto h-[28rem] w-full max-w-md animate-pulse rounded-3xl border border-brand-border bg-white/70" />
        }
      >
        <LoginForm />
      </Suspense>
    </main>
  )
}
