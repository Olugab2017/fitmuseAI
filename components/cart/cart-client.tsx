"use client"

import Link from "next/link"
import { Minus, Plus, Trash2, Heart, ShoppingBag, ArrowRight } from "lucide-react"
import { useCart, updateCartItem, removeCartItem } from "@/lib/use-cart"
import { formatPrice } from "@/lib/fetcher"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { CartItem } from "@/lib/types"

const FREE_SHIPPING = 150
const SHIPPING_COST = 12

export function CartClient() {
  const { active, savedForLater, subtotal, count, isLoading } = useCart()
  const shipping = subtotal >= FREE_SHIPPING || subtotal === 0 ? 0 : SHIPPING_COST
  const total = subtotal + shipping

  if (isLoading) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-center text-muted-foreground">Loading your bag…</div>
  }

  if (active.length === 0 && savedForLater.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
        <ShoppingBag className="size-10 text-muted-foreground" />
        <h1 className="mt-4 font-serif text-2xl">Your bag is empty</h1>
        <p className="mt-2 text-muted-foreground">Discover pieces curated for your style.</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Browse the collection
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-serif text-3xl">Your bag</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4">
          {active.map((item) => (
            <CartRow key={item.id} item={item} />
          ))}

          {savedForLater.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-3 font-serif text-xl">Saved for later</h2>
              <div className="flex flex-col gap-4">
                {savedForLater.map((item) => (
                  <CartRow key={item.id} item={item} saved />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="h-fit rounded-xl border border-border bg-card p-5 lg:sticky lg:top-20">
          <h2 className="font-serif text-xl">Order summary</h2>
          <div className="mt-4 flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal ({count} items)</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
            </div>
            {subtotal > 0 && subtotal < FREE_SHIPPING && (
              <p className="text-xs text-primary">Add {formatPrice(FREE_SHIPPING - subtotal)} for free shipping</p>
            )}
          </div>
          <Separator className="my-4" />
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <Link
            href="/checkout"
            aria-disabled={active.length === 0}
            className={`mt-5 inline-flex h-10 w-full items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 ${
              active.length === 0 ? "pointer-events-none opacity-50" : ""
            }`}
          >
            Checkout <ArrowRight className="ml-2 size-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}

function CartRow({ item, saved }: { item: CartItem; saved?: boolean }) {
  const p = item.product
  if (!p) return null
  return (
    <div className="flex gap-4 rounded-xl border border-border bg-card p-3">
      <Link href={`/product/${p.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.images?.[0] || "/placeholder.svg"} alt={p.title} className="size-full object-cover" />
      </Link>
      <div className="flex flex-1 flex-col">
        <div className="flex justify-between gap-2">
          <div className="min-w-0">
            <Link href={`/product/${p.slug}`} className="line-clamp-1 font-medium hover:underline">
              {p.title}
            </Link>
            <p className="text-xs text-muted-foreground">
              {[item.size, item.color].filter(Boolean).join(" · ")}
            </p>
          </div>
          <span className="font-semibold">{formatPrice(p.price * item.quantity)}</span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-2">
          {saved ? (
            <Button
              variant="outline"
              size="sm"
              className="h-8 bg-transparent"
              onClick={() => updateCartItem(item.id, { savedForLater: false })}
            >
              Move to bag
            </Button>
          ) : (
            <div className="flex items-center rounded-lg border border-border">
              <button
                className="grid size-8 place-items-center text-muted-foreground hover:text-foreground"
                onClick={() => item.quantity > 1 && updateCartItem(item.id, { quantity: item.quantity - 1 })}
                aria-label="Decrease quantity"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="w-8 text-center text-sm">{item.quantity}</span>
              <button
                className="grid size-8 place-items-center text-muted-foreground hover:text-foreground"
                onClick={() => updateCartItem(item.id, { quantity: item.quantity + 1 })}
                aria-label="Increase quantity"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-1">
            {!saved && (
              <button
                className="grid size-8 place-items-center text-muted-foreground hover:text-primary"
                onClick={() => updateCartItem(item.id, { savedForLater: true })}
                aria-label="Save for later"
              >
                <Heart className="size-4" />
              </button>
            )}
            <button
              className="grid size-8 place-items-center text-muted-foreground hover:text-destructive"
              onClick={() => removeCartItem(item.id)}
              aria-label="Remove item"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
