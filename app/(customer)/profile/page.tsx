"use client"

import * as React from "react"

import { Spinner } from "@/components/common/skeletons"
import { ErrorState } from "@/components/admin/data-states"
import { RequireAuth } from "@/components/auth/require-auth"
import {
  AddressFields,
  FieldLabel,
  INPUT_CLASS,
  PHONE_INPUT,
  readAddress,
} from "@/components/customer/address-fields"
import {
  CARD,
  LoadingBlock,
  PageShell,
  PRIMARY_BUTTON,
} from "@/components/customer/page-shell"
import { useAuth } from "@/components/providers/auth-provider"
import { useToast } from "@/components/ui/toast"
import { formatDate } from "@/lib/admin/format"
import { customerApi } from "@/lib/customer/api"
import type { CustomerProfile } from "@/lib/customer/types"
import { useLoad } from "@/lib/customer/use-load"

const CUSTOMER_ROLES = ["customer"] as const

type Changes = Parameters<typeof customerApi.updateProfile>[0]

function ProfileForm({
  title,
  successMessage,
  read,
  onSaved,
  children,
}: {
  title: string
  successMessage: string
  read: (form: FormData) => Changes
  onSaved: (profile: CustomerProfile) => void
  children: React.ReactNode
}) {
  const { showToast } = useToast()
  const [error, setError] = React.useState<string | null>(null)
  const [isSaving, setIsSaving] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const changes = read(new FormData(event.currentTarget))
    setError(null)
    setIsSaving(true)
    try {
      onSaved(await customerApi.updateProfile(changes))
      showToast(successMessage, "success")
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not save your changes."
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className={CARD}>
      <h2 className="mb-4 text-base font-extrabold text-brand-ink">{title}</h2>
      {children}
      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={isSaving}
        className={`mt-5 ${PRIMARY_BUTTON}`}
      >
        {isSaving ? <Spinner /> : null}
        {isSaving ? "Saving..." : "Save"}
      </button>
    </form>
  )
}

function ProfileContent() {
  const { refreshUser } = useAuth()
  const {
    data: profile,
    error,
    reload,
    setData,
  } = useLoad("profile", customerApi.getProfile)

  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!profile) return <LoadingBlock label="Loading your profile" />

  return (
    <div className="space-y-6">
      <ProfileForm
        title="Your details"
        successMessage="Your details were saved."
        read={(form) => ({
          name: String(form.get("name") ?? "").trim(),
          phone: String(form.get("phone") ?? "").trim(),
        })}
        onSaved={(saved) => {
          setData(saved)
          // The menu bar shows the name from the session.
          refreshUser()
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldLabel label="Name">
            <input
              name="name"
              defaultValue={profile.name}
              autoComplete="name"
              maxLength={100}
              required
              className={INPUT_CLASS}
            />
          </FieldLabel>
          <FieldLabel label="Phone number" optional>
            <input
              {...PHONE_INPUT}
              name="phone"
              defaultValue={profile.phone}
              className={INPUT_CLASS}
            />
          </FieldLabel>
          <FieldLabel label="Email">
            <input
              type="email"
              value={profile.email}
              disabled
              className={`${INPUT_CLASS} disabled:bg-brand-cream/60 disabled:text-muted-foreground`}
            />
          </FieldLabel>
          <div>
            <p className="mb-1.5 text-sm font-semibold text-brand-ink">
              Member since
            </p>
            <p className="flex h-11 items-center text-sm text-muted-foreground">
              {formatDate(profile.createdAt)}
            </p>
          </div>
        </div>
      </ProfileForm>

      <ProfileForm
        title="Delivery address"
        successMessage="Your delivery address was saved."
        read={(form) => ({ deliveryAddress: readAddress(form) })}
        onSaved={setData}
      >
        <p className="-mt-2 mb-4 text-sm text-muted-foreground">
          Checkout is filled in with this address.
        </p>
        <AddressFields
          defaults={
            profile.deliveryAddress ?? {
              fullName: profile.name,
              phone: profile.phone,
            }
          }
        />
      </ProfileForm>
    </div>
  )
}

export default function ProfilePage() {
  return (
    <RequireAuth allowedRoles={CUSTOMER_ROLES}>
      <PageShell title="My profile">
        <ProfileContent />
      </PageShell>
    </RequireAuth>
  )
}
