import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-[calc(100vh-10rem)] bg-[radial-gradient(circle_at_top,#f0fdf4_0%,#fffdf8_45%,#ffffff_100%)] px-4 py-10 sm:py-14">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-brand-border bg-white/90 p-6 text-center shadow-sm backdrop-blur sm:p-8">
        <p className="text-xs font-bold tracking-[0.2em] text-brand-green uppercase">Password help</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-ink">Forgot password</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          You can&apos;t reset a password online yet. If your account uses Google, choose Continue with Google on the login page. Otherwise, visit Support.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Link href="/login" className="inline-flex h-11 items-center justify-center rounded-full bg-brand-green px-5 text-sm font-semibold text-white">
            Back to login
          </Link>
          <Link href="/support" className="inline-flex h-11 items-center justify-center rounded-full border border-brand-border px-5 text-sm font-semibold text-brand-ink">
            Go to support
          </Link>
        </div>
      </div>
    </main>
  );
}
