"use client";

import * as React from "react";
import { SaveIcon } from "lucide-react";

import { ErrorState, ListSkeleton } from "@/components/admin/data-states";
import { Spinner } from "@/components/common/skeletons";
import { useToast } from "@/components/ui/toast";
import { useLoad } from "@/lib/customer/use-load";
import { storeManagerApi, type StoreManagerProfile } from "@/lib/store-manager/api";

const INPUT =
  "h-11 w-full rounded-xl border border-console-line bg-white px-3 text-sm text-brand-ink outline-none transition focus:border-brand-green focus:ring-3 focus:ring-brand-green/15 read-only:bg-console-soft read-only:text-console-muted";

function Field({ label, ...props }: { label: string } & React.ComponentProps<"input">) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-brand-ink">{label}</span>
      <input className={INPUT} {...props} />
    </label>
  );
}

function ProfileForm({ profile }: { profile: StoreManagerProfile }) {
  const { showToast } = useToast();
  const [name, setName] = React.useState(profile.name);
  const [image, setImage] = React.useState(profile.image ?? "");
  const [isSaving, setIsSaving] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    try {
      await storeManagerApi.updateProfile({ name: name.trim(), image: image.trim() || null });
      showToast("Profile updated.", "success");
    } catch (cause) {
      showToast(cause instanceof Error ? cause.message : "Could not update your profile.", "error");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-console-line bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required />
        <Field label="Email" type="email" value={profile.email} readOnly />
        <Field label="Store" value={profile.store?.name ?? "No store yet"} readOnly />
        <Field
          label="Photo link (optional)"
          type="url"
          value={image}
          onChange={(event) => setImage(event.target.value)}
          placeholder="https://"
        />
      </div>
      <button
        type="submit"
        disabled={isSaving || !name.trim()}
        className="inline-flex items-center gap-2 rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-green-dark disabled:opacity-60"
      >
        {isSaving ? <Spinner /> : <SaveIcon className="size-4" aria-hidden="true" />}
        {isSaving ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}

export default function ProfilePage() {
  const { data, error, reload } = useLoad("profile", async () => (await storeManagerApi.getProfile()).data);

  return (
    <section className="mx-auto w-full max-w-3xl space-y-5">
      <h1 className="text-xl font-extrabold tracking-tight text-brand-ink">Profile</h1>
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : data ? (
        <ProfileForm key={data.id} profile={data} />
      ) : (
        <ListSkeleton label="Loading your profile" rows={3} />
      )}
    </section>
  );
}
