import type { UserRole } from "@/lib/auth/types"
import { ROLE_BADGE_CLASS_BY_ROLE, ROLE_LABEL_BY_ROLE } from "@/lib/navigation"
import { cn } from "@/lib/utils"

type RoleBadgeProps = {
  role: UserRole
  className?: string
}

export function RoleBadge({ role, className }: RoleBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] leading-none font-bold tracking-wider uppercase",
        ROLE_BADGE_CLASS_BY_ROLE[role],
        className
      )}
    >
      {ROLE_LABEL_BY_ROLE[role]}
    </span>
  )
}
