"use client"

import { usePathname, useRouter } from "next/navigation"
import * as React from "react"
import { ShoppingBasketIcon } from "lucide-react"

import { Spinner } from "@/components/common/skeletons"
import { useAuth } from "@/components/providers/auth-provider"
import { useCart } from "@/components/providers/cart-provider"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"

type AddToCartButtonProps = {
  product: { id: string; name: string; inStock: boolean }
  quantity?: number
  label?: string
  className?: string
}

export function AddToCartButton({
  product,
  quantity = 1,
  label = "Add to Cart",
  className,
}: AddToCartButtonProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, isPending } = useAuth()
  const { addItem } = useCart()
  const { showToast } = useToast()
  const [isAdding, setIsAdding] = React.useState(false)

  async function handleClick() {
    if (!user) {
      showToast("Please log in to add items to your cart.", "info")
      const next = pathname + window.location.search
      router.push(`/login?next=${encodeURIComponent(next)}`)
      return
    }
    if (user.role !== "customer") {
      showToast("Only customer accounts can shop.", "info")
      return
    }
    setIsAdding(true)
    if (await addItem(product.id, quantity)) {
      showToast(`${product.name} added to your cart.`, "success")
    }
    setIsAdding(false)
  }

  return (
    <Button
      type="button"
      onClick={handleClick}
      disabled={!product.inStock || isPending || isAdding}
      aria-label={`Add ${product.name} to cart`}
      className={className}
    >
      {isAdding ? (
        <Spinner />
      ) : (
        <ShoppingBasketIcon className="size-4" aria-hidden="true" />
      )}
      {!product.inStock ? "Out of stock" : isAdding ? "Adding..." : label}
    </Button>
  )
}
