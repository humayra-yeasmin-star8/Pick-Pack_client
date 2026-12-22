export type UserRole = "customer" | "store_manager" | "admin"

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
}
