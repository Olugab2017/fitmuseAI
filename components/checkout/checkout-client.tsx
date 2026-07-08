"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2, Lock } from "lucide-react"
import { mutate } from "swr"
import { toast } from "sonner"
import { useCart } from "@/lib/use-cart"
import { useUser } from "@/lib/use-user"
import { formatPrice } from "@/lib/fetcher"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

const FREE_SHIPPING = 150
const SHIPPING_COST = 12

export function CheckoutClient() {
  const router = useRouter()
  const { user } = useUser()
  const { active, subtotal } = useCart()
  const [placing, setPlacing] = useState(false)
  const [done, setDone] = useState<{ id: number } | null>(null)

  const shipping = subtotal >= FREE_SHIPPING || subtotal === 0 ? 0 : SHIPPING_COST
  const total = subtotal + shipping

  async function placeOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setPlacing(true)
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shipping: {
            name: form.get("name"),
            address: form.get("address"),
            city: form.get("city"),
            zip: form.get("zip"),
            country: form.get("country"),
          },
          paymentMethod: "card",
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Could not place order")
      await mutate("/api/cart")
      setDone({ id: data.order.id })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not place order")
    } finally {
      setPlacing(false)
    }
  }

  if (done) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
        <CheckCircle2 className="size-12 text-primary" />
        <h1 className="mt-4 font-serif text-2xl">Order confirmed</h1>
        <p className="mt-2 text-muted-foreground">
          Thank you{user?.name ? `, ${user.name.split(" ")[0]}` : ""}! Your order #{done.id} is being prepared.
        </p>
        <div className="mt-6 flex gap-3">
          <Button onClick={() => router.push("/profile")} variant="outline" className="bg-transparent">
            View orders
          </Button>
          <Button onClick={() => router.push("/feed")}>Keep shopping</Button>
        </div>
      </div>
    )
  }

  if (active.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-muted-foreground">Your bag is empty.</p>
        <Button className="mt-4" onClick={() => router.push("/shop")}>
          Browse the collection
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-serif text-3xl">Checkout</h1>
      <form onSubmit={placeOrder} className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-6">
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="font-serif text-xl">Shipping details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field name="name" label="Full name" defaultValue={user?.name ?? ""} required className="sm:col-span-2" />
              <Field name="address" label="Address" required className="sm:col-span-2" />
              <Field name="city" label="City" required />
              <Field name="zip" label="ZIP / Postal code" required />
              <Field name="country" label="Country" defaultValue="United States" required className="sm:col-span-2" />
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="flex items-center gap-2 font-serif text-xl">
              Payment <Lock className="size-4 text-muted-foreground" />
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">Demo checkout — no real payment is processed.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field name="card" label="Card number" defaultValue="4242 4242 4242 4242" className="sm:col-span-2" />
              <Field name="exp" label="Expiry" defaultValue="12/28" />
              <Field name="cvc" label="CVC" defaultValue="123" />
            </div>
          </section>
        </div>

        <div className="h-fit rounded-xl border border-border bg-card p-5 lg:sticky lg:top-20">
          <h2 className="font-serif text-xl">Summary</h2>
          <div className="mt-4 flex flex-col gap-3">
            {active.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.product?.images?.[0] || "/placeholder.svg"} alt="" className="size-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm">{item.product?.title}</p>
                  <p className="text-xs text-muted-foreground">Qty {item.quantity}</p>
                </div>
                <span className="text-sm">{formatPrice((item.product?.price ?? 0) * item.quantity)}</span>
              </div>
            ))}
          </div>
          <Separator className="my-4" />
          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
            </div>
            <div className="flex justify-between pt-1 font-semibold">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
          <Button type="submit" disabled={placing} className="mt-5 w-full">
            {placing ? "Placing order…" : `Pay ${formatPrice(total)}`}
          </Button>
        </div>
      </form>
    </div>
  )
}

function Field({
  name,
  label,
  defaultValue,
  required,
  className,
}: {
  name: string
  label: string
  defaultValue?: string
  required?: boolean
  className?: string
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} defaultValue={defaultValue} required={required} />
    </div>
  )
}
