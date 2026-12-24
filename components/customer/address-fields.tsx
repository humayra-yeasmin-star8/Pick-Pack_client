import type { DeliveryAddress } from "@/lib/customer/types"

export const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-brand-border bg-white px-3.5 text-sm text-brand-ink transition outline-none placeholder:text-muted-foreground/70 focus:border-brand-green focus:ring-3 focus:ring-brand-green/15"

export const PHONE_INPUT = {
  type: "tel",
  autoComplete: "tel",
  placeholder: "01712345678",
  pattern: "(\\+?88)?01[3-9][0-9]{8}",
  title: "A Bangladeshi phone number, like 01712345678",
} as const

const FIELDS: ReadonlyArray<
  { name: keyof DeliveryAddress; label: string } & Omit<
    React.ComponentProps<"input">,
    "name"
  >
> = [
  {
    name: "fullName",
    label: "Full name",
    autoComplete: "name",
    maxLength: 100,
    required: true,
  },
  { name: "phone", label: "Phone number", required: true, ...PHONE_INPUT },
  {
    name: "addressLine",
    label: "Address",
    autoComplete: "street-address",
    placeholder: "House, road, block",
    maxLength: 200,
    required: true,
    className: "sm:col-span-2",
  },
  {
    name: "area",
    label: "Area",
    autoComplete: "address-level3",
    placeholder: "Banani",
    maxLength: 100,
    required: true,
  },
  {
    name: "city",
    label: "City",
    autoComplete: "address-level2",
    placeholder: "Dhaka",
    maxLength: 100,
    required: true,
  },
  {
    name: "postalCode",
    label: "Postal code",
    autoComplete: "postal-code",
    maxLength: 10,
  },
]

export function FieldLabel({
  label,
  optional,
  children,
  className,
}: {
  label: string
  optional?: boolean
  children: React.ReactNode
  className?: string
}) {
  return (
    <label className={className}>
      <span className="mb-1.5 block text-sm font-semibold text-brand-ink">
        {label}
        {optional ? (
          <span className="font-normal text-muted-foreground"> (optional)</span>
        ) : null}
      </span>
      {children}
    </label>
  )
}

/** Uncontrolled address inputs, shared by checkout and the profile page. */
export function AddressFields({
  defaults,
}: {
  defaults: Partial<DeliveryAddress>
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {FIELDS.map(({ name, label, className, ...input }) => (
        <FieldLabel
          key={name}
          label={label}
          optional={!input.required}
          className={className}
        >
          <input
            {...input}
            name={name}
            defaultValue={defaults[name] ?? ""}
            className={INPUT_CLASS}
          />
        </FieldLabel>
      ))}
    </div>
  )
}

export function readAddress(form: FormData): DeliveryAddress {
  const read = (name: string) => String(form.get(name) ?? "").trim()
  return {
    fullName: read("fullName"),
    phone: read("phone"),
    addressLine: read("addressLine"),
    area: read("area"),
    city: read("city"),
    postalCode: read("postalCode"),
  }
}
