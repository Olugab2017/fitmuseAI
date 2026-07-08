"use client"

import { useState } from "react"
import useSWR from "swr"
import Image from "next/image"
import { Package, Heart, Sparkles, Settings, LogOut } from "lucide-react"
import { toast } from "sonner"
import type { User, Order, SavedLook, TryOnRecord } from "@/lib/types"
import { fetcher, formatPrice } from "@/lib/fetcher"
import { useUser } from "@/lib/use-user"
import { imageSrc } from "@/lib/image-src"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { StyleProfileCard } from "@/components/feed/style-profile-card"

export function ProfileClient({ initialUser }: { initialUser: User | null }) {
  const { user, mutate } = useUser(initialUser ?? undefined)

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" })
    window.location.href = "/login"
  }

  if (!user) return null

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center gap-4">
        <Avatar className="size-16">
          <AvatarImage src={user.avatar_url ?? (user.selfie_url ? imageSrc(user.selfie_url) : undefined)} alt={user.name ?? "You"} />
          <AvatarFallback className="text-lg">{(user.name || user.email).charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h1 className="font-serif text-2xl">{user.name || "Your profile"}</h1>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>
        <Button variant="outline" onClick={logout} className="bg-transparent">
          <LogOut className="mr-2 size-4" /> Sign out
        </Button>
      </div>

      <Tabs defaultValue="orders" className="mt-8">
        <TabsList>
          <TabsTrigger value="orders">
            <Package className="mr-1.5 size-4" /> Orders
          </TabsTrigger>
          <TabsTrigger value="looks">
            <Heart className="mr-1.5 size-4" /> Saved
          </TabsTrigger>
          <TabsTrigger value="tryon">
            <Sparkles className="mr-1.5 size-4" /> Try-ons
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="mr-1.5 size-4" /> Preferences
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="mt-6">
          <OrdersTab />
        </TabsContent>
        <TabsContent value="looks" className="mt-6">
          <SavedTab />
        </TabsContent>
        <TabsContent value="tryon" className="mt-6">
          <TryOnTab />
        </TabsContent>
        <TabsContent value="settings" className="mt-6">
          <div className="flex flex-col gap-6">
            {user.style_summary && <StyleProfileCard user={user} />}
            <PreferencesForm user={user} onSaved={mutate} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function OrdersTab() {
  const { data } = useSWR<{ orders: Order[] }>("/api/orders", fetcher)
  const orders = data?.orders ?? []
  if (orders.length === 0) {
    return <p className="py-12 text-center text-muted-foreground">No orders yet.</p>
  }
  return (
    <div className="flex flex-col gap-4">
      {orders.map((o) => (
        <div key={o.id} className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Order #{o.id}</p>
              <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</p>
            </div>
            <Badge className="capitalize">{o.status}</Badge>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {o.items.map((it, i) => (
              <div key={i} className="relative size-14 overflow-hidden rounded-md bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageSrc(it.image) || "/placeholder.svg"} alt={it.title} className="size-full object-cover" />
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm font-semibold">{formatPrice(o.total)}</p>
        </div>
      ))}
    </div>
  )
}

function SavedTab() {
  const { data } = useSWR<{ looks: SavedLook[] }>("/api/saved-looks", fetcher)
  const looks = data?.looks ?? []
  if (looks.length === 0) {
    return <p className="py-12 text-center text-muted-foreground">No saved looks yet.</p>
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {looks.map((l) => (
        <div key={l.id} className="relative aspect-[3/4] overflow-hidden rounded-xl border border-border bg-muted">
          <Image src={imageSrc(l.image_url) || "/placeholder.svg"} alt={l.title || "Saved look"} fill className="object-cover" />
          {l.title && (
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent p-2 text-xs">
              {l.title}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

function TryOnTab() {
  const { data } = useSWR<TryOnRecord[]>("/api/tryon/history", fetcher)
  const history = data ?? []
  if (history.length === 0) {
    return <p className="py-12 text-center text-muted-foreground">No try-ons yet.</p>
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {history.map((h) => (
        <div key={h.id} className="relative aspect-[3/4] overflow-hidden rounded-xl border border-border bg-muted">
          <Image src={imageSrc(h.result_image_url) || "/placeholder.svg"} alt={h.label || "Try-on"} fill className="object-cover" />
        </div>
      ))}
    </div>
  )
}

function PreferencesForm({ user, onSaved }: { user: User; onSaved: () => void }) {
  const [saving, setSaving] = useState(false)

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setSaving(true)
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          preferredSize: form.get("preferred_size"),
          budget: form.get("budget"),
        }),
      })
      if (!res.ok) throw new Error()
      onSaved()
      toast.success("Preferences saved")
    } catch {
      toast.error("Could not save preferences")
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="rounded-xl border border-border bg-card p-5">
      <h2 className="font-serif text-xl">Preferences</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" defaultValue={user.name ?? ""} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="preferred_size">Preferred size</Label>
          <Input id="preferred_size" name="preferred_size" defaultValue={user.preferred_size ?? ""} placeholder="e.g. M" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="budget">Budget</Label>
          <Input id="budget" name="budget" defaultValue={user.budget ?? ""} placeholder="e.g. $100-300" />
        </div>
      </div>
      <Button type="submit" disabled={saving} className="mt-4">
        {saving ? "Saving…" : "Save preferences"}
      </Button>
    </form>
  )
}
