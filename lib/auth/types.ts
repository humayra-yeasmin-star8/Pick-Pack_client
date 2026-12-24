export type UserRole = "customer" | "store_manager" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string | null;
}

export function toAuthUser(value: unknown): AuthUser | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const id = typeof record.id === "string" ? record.id : "";
  const name = typeof record.name === "string" ? record.name : "";
  const email = typeof record.email === "string" ? record.email : "";
  const roleValue = typeof record.role === "string" ? record.role.trim() : String(record.role);
  const role: UserRole =
    roleValue === "admin" || roleValue === "store_manager" || roleValue === "customer"
      ? roleValue
      : "customer";
  if (!id || !email) return null;
  return {
    id,
    name: name || email,
    email,
    role,
    image: typeof record.image === "string" ? record.image : null,
  };
}

/** True when an admin has blocked this account. */
export function isBlockedUser(value: unknown): boolean {
  const status = (value as { status?: unknown } | null | undefined)?.status;
  return typeof status === "string" && status.trim().toLowerCase() === "blocked";
}
