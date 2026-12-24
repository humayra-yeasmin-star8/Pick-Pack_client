"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { EyeIcon, EyeOffIcon, LogInIcon } from "lucide-react";

import { Spinner } from "@/components/common/skeletons";
import { useToast } from "@/components/ui/toast";
import {
  authClient,
  connectionFailed,
  getAuthCallbackURL,
  getSafeRedirectPath,
  userEmailExists,
} from "@/lib/auth/client";
import { toAuthUser } from "@/lib/auth/types";
import { DASHBOARD_PATH_BY_ROLE } from "@/lib/navigation";

const BLOCKED_MESSAGE =
  "This account has been blocked, so you can't log in. Please contact support.";

type FieldErrors = {
  email?: string;
  password?: string;
};

function validate(values: { email: string; password: string }): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
    errors.email = "Enter a valid email address.";
  if (!values.password) errors.password = "Password is required.";
  return errors;
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.2-.9 2.2-1.9 2.9l3 2.3c1.8-1.7 2.8-4.1 2.8-7 0-.7-.1-1.4-.2-2.1H12Z"/>
      <path fill="#34A853" d="M12 22c2.4 0 4.5-.8 6-2.2l-3-2.3c-.8.6-1.8.9-3 .9-2.3 0-4.3-1.6-5-3.8H3.9v2.4A9.99 9.99 0 0 0 12 22Z"/>
      <path fill="#4A90E2" d="M7 14.6c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V8.6H3.9A10 10 0 0 0 2.8 13c0 1.6.4 3.1 1.1 4.4L7 14.6Z"/>
      <path fill="#FBBC05" d="M12 6.6c1.3 0 2.5.5 3.4 1.3l2.6-2.6C16.5 3.7 14.4 2.8 12 2.8A9.99 9.99 0 0 0 3.9 8.6L7 11c.7-2.2 2.7-3.8 5-4.4Z"/>
    </svg>
  );
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const session = authClient.useSession();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  // A refused Google login comes back here with the reason in the address.
  const googleError = searchParams.get("error");
  const [notice, setNotice] = React.useState<string | null>(
    googleError === "ACCOUNT_BLOCKED"
      ? BLOCKED_MESSAGE
      : googleError
        ? "Google login did not work. Please try again."
        : null,
  );

  React.useEffect(() => {
    const user = toAuthUser(session.data?.user);
    if (!user) return;
    const next = searchParams.get("next");
    const destination = next
      ? getSafeRedirectPath(next, DASHBOARD_PATH_BY_ROLE[user.role] ?? "/")
      : DASHBOARD_PATH_BY_ROLE[user.role] ?? "/";
    router.replace(destination);
  }, [session.data?.user, router, searchParams]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate({ email, password });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setNotice(null);
    setIsSubmitting(true);
    // Unknown email → prompt to register instead of a failed sign-in.
    try {
      const exists = await userEmailExists(email.trim());
      if (!exists) {
        setIsSubmitting(false);
        showToast("Don't have an account, please register.", "info");
        router.push("/register");
        return;
      }
    } catch {
      // Email check unavailable; fall through to the sign-in attempt.
    }
    const { data, error } = await authClient.signIn.email({
      email: email.trim(),
      password,
      rememberMe: true,
    }).catch(connectionFailed);
    setIsSubmitting(false);

    if (error?.code === "ACCOUNT_BLOCKED") {
      setNotice(BLOCKED_MESSAGE);
      return;
    }
    if (error) {
      showToast(error.message || "Login failed. Please check your details.", "error");
      return;
    }

    const user = toAuthUser(data?.user);
    showToast("Logged in successfully.", "success");
    const next = searchParams.get("next");
    const destination = getSafeRedirectPath(
      next,
      user ? DASHBOARD_PATH_BY_ROLE[user.role] : "/",
    );
    router.push(destination);
    router.refresh();
  }

  async function handleGoogleLogin() {
    // Better Auth runs on a separate API origin, so relative callbackURLs
    // resolve against BETTER_AUTH_URL instead of the frontend origin.
    const next = getSafeRedirectPath(searchParams.get("next"), "/login");
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: getAuthCallbackURL(next),
      errorCallbackURL: getAuthCallbackURL("/login"),
    }).catch(connectionFailed);
    if (error) {
      showToast(error.message || "Google sign-in is unavailable.", "error");
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-brand-border bg-white/90 p-6 shadow-sm backdrop-blur sm:p-8">
      <div className="mb-6 text-center">
        <p className="text-xs font-bold tracking-[0.2em] text-brand-green uppercase">Welcome back</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-ink">Log in to Pick&amp;Pack</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Access your orders, cart, and personalized grocery experience.
        </p>
      </div>

      {notice ? (
        <p role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {notice}
        </p>
      ) : null}

      <button
        type="button"
        onClick={handleGoogleLogin}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-brand-border bg-white px-4 text-sm font-semibold text-brand-ink transition-all duration-200 hover:border-brand-green/30 hover:bg-brand-green-soft"
      >
        <GoogleMark />
        Continue with Google
      </button>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-brand-border" />
        <span className="text-xs font-medium text-muted-foreground">or continue with email</span>
        <div className="h-px flex-1 bg-brand-border" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-brand-ink">
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 w-full rounded-2xl border border-brand-border bg-brand-cream/40 px-4 text-sm text-brand-ink outline-none transition-all placeholder:text-muted-foreground/80 focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "login-email-error" : undefined}
          />
          {errors.email ? (
            <p id="login-email-error" className="mt-1.5 text-xs text-red-600">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <label htmlFor="login-password" className="block text-sm font-semibold text-brand-ink">
              Password
            </label>
            <Link href="/forgot-password" className="text-xs font-semibold text-brand-green hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="h-11 w-full rounded-2xl border border-brand-border bg-brand-cream/40 px-4 pr-11 text-sm text-brand-ink outline-none transition-all placeholder:text-muted-foreground/80 focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "login-password-error" : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-brand-ink"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
            </button>
          </div>
          {errors.password ? (
            <p id="login-password-error" className="mt-1.5 text-xs text-red-600">
              {errors.password}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-green px-5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-green-dark disabled:translate-y-0 disabled:opacity-70"
        >
          {isSubmitting ? <Spinner /> : <LogInIcon className="size-4" aria-hidden="true" />}
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-brand-green hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
}
