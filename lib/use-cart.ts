"use client"

import useSWR, { mutate } from "swr"
import { fetcher } from "./fetcher"
import type { CartItem } from "./types"

export function useCart() {
  const { data, error, isLoading } = useSWR<{ items: CartItem[] }>("/api/cart", fetcher)
  const items = data?.items ?? []
  const active = items.filter((i) => !i.saved_for_later)
  const savedForLater = items.filter((i) => i.saved_for_later)
  const count = active.reduce((s, i) => s + i.quantity, 0)
  const subtotal = active.reduce((s, i) => s + (i.product?.price ?? 0) * i.quantity, 0)

  return { items, active, savedForLater, count, subtotal, error, isLoading }
}

export async function addToCart(input: { productId: number; size?: string; color?: string; quantity?: number }) {
  await fetch("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  })
  await mutate("/api/cart")
}

export async function updateCartItem(id: number, patch: { quantity?: number; savedForLater?: boolean }) {
  await fetch("/api/cart", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, ...patch }),
  })
  await mutate("/api/cart")
}

export async function removeCartItem(id: number) {
  await fetch(`/api/cart?id=${id}`, { method: "DELETE" })
  await mutate("/api/cart")
}
