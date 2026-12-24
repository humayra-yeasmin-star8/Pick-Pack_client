"use client";

import * as React from "react";
import { SaveIcon, ShieldCheckIcon, UserRoundIcon } from "lucide-react";

import { Spinner } from "@/components/common/skeletons";
import { ErrorState, ListSkeleton } from "@/components/admin/data-states";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { useToast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin/api";
import { formatDate, initials } from "@/lib/admin/format";
import type { AdminProfile } from "@/lib/admin/types";

export default function AdminProfilePage() {
  const { showToast } = useToast();
  const [profile, setProfile] = React.useState<AdminProfile | null>(null);
  const [name, setName] = React.useState("");
  const [image, setImage] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const loadProfile = React.useCallback(() => {
    setIsLoading(true);
    setError(null);
    adminApi
      .getProfile()
      .then((result) => {
        setProfile(result.data);
        setName(result.data.name);
        setImage(result.data.image ?? "");
      })
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not load your admin profile.",
        );
      })
      .finally(() => setIsLoading(false));
  }, []);

  React.useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const isDirty =
    profile !== null &&
    (name.trim() !== profile.name || image.trim() !== (profile.image ?? ""));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile || !isDirty) return;

    if (!name.trim()) {
      showToast("Name is required.", "error");
      return;
    }

    setIsSaving(true);
    try {
      const result = await adminApi.updateProfile({
        name: name.trim(),
        image: image.trim() || null,
      });
      setProfile(result.data);
      setName(result.data.name);
      setImage(result.data.image ?? "");
      showToast("Profile updated.", "success");
    } catch (cause) {
      showToast(
        cause instanceof Error ? cause.message : "Could not update profile.",
        "error",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <PageHeader
        eyebrow="Admin"
        title="My Profile"
        description="Your admin account details. You can update your display name and profile image; role and account status are managed by the system."
      />

      {isLoading ? <ListSkeleton label="Loading your profile" rows={3} /> : null}
      {error ? <ErrorState message={error} onRetry={loadProfile} /> : null}

      {profile && !isLoading ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
          <section className="rounded-2xl border border-brand-border bg-[#0f2e1d] p-5 text-white">
            <div className="flex items-center gap-3">
              {profile.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.image}
                  alt=""
                  className="size-14 rounded-full object-cover"
                />
              ) : (
                <span className="flex size-14 items-center justify-center rounded-full bg-brand-yellow-neon text-lg font-extrabold text-[#0f2e1d]">
                  {initials(profile.name, profile.email)}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-base font-extrabold">
                  {profile.name}
                </p>
                <p className="truncate text-xs text-white/60">{profile.email}</p>
              </div>
            </div>

            <dl className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-white/50">Role</dt>
                <dd className="font-semibold capitalize">{profile.role}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-white/50">Status</dt>
                <dd>
                  <StatusBadge status={profile.status} />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-white/50">Member since</dt>
                <dd className="text-xs">{formatDate(profile.createdAt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-white/50">Last updated</dt>
                <dd className="text-xs">{formatDate(profile.updatedAt)}</dd>
              </div>
            </dl>

            <p className="mt-5 flex items-start gap-2 rounded-xl bg-white/5 p-3 text-xs text-white/60">
              <ShieldCheckIcon
                className="mt-0.5 size-4 shrink-0 text-brand-yellow-neon"
                aria-hidden="true"
              />
              Admin access is verified on the server for every request.
            </p>
          </section>

          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-brand-border bg-white p-5"
          >
            <div className="flex items-center gap-2">
              <UserRoundIcon
                className="size-4 text-brand-green"
                aria-hidden="true"
              />
              <h2 className="text-sm font-extrabold text-brand-ink">
                Editable details
              </h2>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold tracking-wider text-[#7a877e] uppercase">
                Display name
              </span>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={120}
                required
                className="h-10 w-full rounded-xl border border-brand-border bg-[#faf8f1] px-3 text-sm text-brand-ink outline-none transition placeholder:text-[#9aa79e] focus:border-brand-green focus:ring-3 focus:ring-brand-green/15"
                placeholder="Your name"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold tracking-wider text-[#7a877e] uppercase">
                Profile image URL
              </span>
              <input
                type="url"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                className="h-10 w-full rounded-xl border border-brand-border bg-[#faf8f1] px-3 text-sm text-brand-ink outline-none transition placeholder:text-[#9aa79e] focus:border-brand-green focus:ring-3 focus:ring-brand-green/15"
                placeholder="https://…"
              />
              <span className="block text-xs text-[#9aa79e]">
                Leave empty to use your initials.
              </span>
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold tracking-wider text-[#7a877e] uppercase">
                  Email
                </span>
                <input
                  type="email"
                  value={profile.email}
                  readOnly
                  disabled
                  className="h-10 w-full cursor-not-allowed rounded-xl border border-brand-border bg-[#f2efe6] px-3 text-sm text-[#7a877e]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-bold tracking-wider text-[#7a877e] uppercase">
                  Role
                </span>
                <input
                  type="text"
                  value={profile.role}
                  readOnly
                  disabled
                  className="h-10 w-full cursor-not-allowed rounded-xl border border-brand-border bg-[#f2efe6] px-3 text-sm text-[#7a877e] capitalize"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#f0eadc] pt-4">
              <button
                type="button"
                onClick={() => {
                  setName(profile.name);
                  setImage(profile.image ?? "");
                }}
                disabled={!isDirty || isSaving}
                className="rounded-full border border-brand-border bg-white px-4 py-2 text-xs font-bold text-brand-ink transition hover:bg-[#f7f3e8] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={!isDirty || isSaving}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-green px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-green/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? <Spinner className="size-3.5" /> : <SaveIcon className="size-3.5" />}
                {isSaving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
