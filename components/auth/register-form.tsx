"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { EyeIcon, EyeOffIcon, UserPlusIcon } from "lucide-react";

import { useToast } from "@/components/ui/toast";
import { authClient, getAuthCallbackURL, userEmailExists } from "@/lib/auth/client";
import { DASHBOARD_PATH_BY_ROLE } from "@/lib/navigation";

type RoleOption = "customer" | "store_manager";

type FieldErrors = {
  name?: string;
  email?: string;
  photoUrl?: string;
  password?: string;
  role?: string;
};

function validate(values: {
  name: string;
  email: string;
  photoUrl: string;
  password: string;
  role: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.name.trim()) errors.name = "Name is required.";
  else if (values.name.trim().length < 2) errors.name = "Name is too short.";

  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
    errors.email = "Enter a valid email address.";

  if (values.photoUrl.trim()) {
    try {
      const url = new URL(values.photoUrl.trim());
      if (!["http:", "https:"].includes(url.protocol)) {
        errors.photoUrl = "Photo URL must start with http:// or https://.";
      }
    } catch {
      errors.photoUrl = "Enter a valid photo URL.";
    }
  }

  if (!values.password) errors.password = "Password is required.";
  else {
    if (values.password.length < 6)
      errors.password = "Password must be at least 6 characters long.";
    else if (!/[A-Z]/.test(values.password))
      errors.password = "Password must contain at least one uppercase letter.";
    else if (!/[a-z]/.test(values.password))
      errors.password = "Password must contain at least one lowercase letter.";
  }

  if (values.role !== "customer" && values.role !== "store_manager") {
    errors.role = "Please select a role.";
  }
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

export function RegisterForm() {
  const router = useRouter();
  const { showToast } = useToast();

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [photoUrl, setPhotoUrl] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState<RoleOption>("customer");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = { name, email, photoUrl, password, role };
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    // Existing email → prompt to log in instead of a duplicate sign-up.
    try {
      const exists = await userEmailExists(email.trim());
      if (exists) {
        setIsSubmitting(false);
        showToast("You already have an account.", "info");
        router.push("/login");
        return;
      }
    } catch {
      // Email check unavailable; fall through to sign-up.
    }
    const { error } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      image: photoUrl.trim() || undefined,
      // Better Auth passes additional fields through; server clamps the role.
      role,
      callbackURL: "/",
    });

    if (error) {
      setIsSubmitting(false);
      if (error.message?.includes("already exists")) {
        // Email was created between the pre-check and sign-up.
        showToast("You already have an account.", "info");
        router.push("/login");
        return;
      }
      showToast(error.message || "Registration failed. Please try again.", "error");
      return;
    }

    // Auto sign-in so the user lands on home with a profile icon, as requested.
    const signIn = await authClient.signIn.email({
      email: email.trim(),
      password,
      rememberMe: true,
      callbackURL: "/",
    });

    setIsSubmitting(false);

    if (signIn.error) {
      showToast("Account created. Please log in.", "success");
      router.push("/login");
      return;
    }

    showToast("Account created successfully.", "success");
    router.push(DASHBOARD_PATH_BY_ROLE[role]);
    router.refresh();
  }

  async function handleGoogleLogin() {
    // Better Auth runs on a separate API origin, so relative callbackURLs
    // resolve against BETTER_AUTH_URL instead of the frontend origin.
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: getAuthCallbackURL("/"),
      errorCallbackURL: getAuthCallbackURL("/register"),
    });
    if (error) {
      showToast(error.message || "Google sign-in is unavailable.", "error");
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-brand-border bg-white/90 p-6 shadow-sm backdrop-blur sm:p-8">
      <div className="mb-6 text-center">
        <p className="text-xs font-bold tracking-[0.2em] text-brand-green uppercase">Get started</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-ink">Create your account</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Join Pick&amp;Pack for fresh groceries from trusted local stores.
        </p>
      </div>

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
        <span className="text-xs font-medium text-muted-foreground">or register with email</span>
        <div className="h-px flex-1 bg-brand-border" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="register-name" className="mb-1.5 block text-sm font-semibold text-brand-ink">
            Name
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="h-11 w-full rounded-2xl border border-brand-border bg-brand-cream/40 px-4 text-sm text-brand-ink outline-none transition-all placeholder:text-muted-foreground/80 focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "register-name-error" : undefined}
          />
          {errors.name ? <p id="register-name-error" className="mt-1.5 text-xs text-red-600">{errors.name}</p> : null}
        </div>

        <div>
          <label htmlFor="register-email" className="mb-1.5 block text-sm font-semibold text-brand-ink">
            Email
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 w-full rounded-2xl border border-brand-border bg-brand-cream/40 px-4 text-sm text-brand-ink outline-none transition-all placeholder:text-muted-foreground/80 focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "register-email-error" : undefined}
          />
          {errors.email ? <p id="register-email-error" className="mt-1.5 text-xs text-red-600">{errors.email}</p> : null}
        </div>

        <div>
          <label htmlFor="register-photo" className="mb-1.5 block text-sm font-semibold text-brand-ink">
            Photo URL <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <input
            id="register-photo"
            name="photoUrl"
            type="url"
            autoComplete="photo"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="h-11 w-full rounded-2xl border border-brand-border bg-brand-cream/40 px-4 text-sm text-brand-ink outline-none transition-all placeholder:text-muted-foreground/80 focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"
            aria-invalid={!!errors.photoUrl}
            aria-describedby={errors.photoUrl ? "register-photo-error" : undefined}
          />
          {errors.photoUrl ? <p id="register-photo-error" className="mt-1.5 text-xs text-red-600">{errors.photoUrl}</p> : null}
        </div>

        <div>
          <label htmlFor="register-password" className="mb-1.5 block text-sm font-semibold text-brand-ink">
            Password
          </label>
          <div className="relative">
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              className="h-11 w-full rounded-2xl border border-brand-border bg-brand-cream/40 px-4 pr-11 text-sm text-brand-ink outline-none transition-all placeholder:text-muted-foreground/80 focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"
              aria-invalid={!!errors.password}
              aria-describedby="register-password-help register-password-error"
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
          <p id="register-password-help" className="mt-1.5 text-xs text-muted-foreground">
            At least 6 characters, with one uppercase and one lowercase letter.
          </p>
          {errors.password ? <p id="register-password-error" className="mt-1 text-xs text-red-600">{errors.password}</p> : null}
        </div>

        <div>
          <label htmlFor="register-role" className="mb-1.5 block text-sm font-semibold text-brand-ink">
            Register as
          </label>
          <select
            id="register-role"
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value as RoleOption)}
            className="h-11 w-full rounded-2xl border border-brand-border bg-brand-cream/40 px-4 text-sm text-brand-ink outline-none transition-all focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"
            aria-invalid={!!errors.role}
          >
            <option value="customer">Normal User (Customer)</option>
            <option value="store_manager">Store Manager</option>
          </select>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Admin access is assigned by an admin from the dashboard.
          </p>
          {errors.role ? <p className="mt-1 text-xs text-red-600">{errors.role}</p> : null}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-green px-5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-green-dark disabled:translate-y-0 disabled:opacity-70"
        >
          <UserPlusIcon className="size-4" aria-hidden="true" />
          {isSubmitting ? "Creating account..." : "Register"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-green hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
}
