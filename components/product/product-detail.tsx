"use client"

import { useState } from "react"
import { Star, Sparkles, ShoppingBag, Heart, Truck, RotateCcw } from "lucide-react"
import { toast } from "sonner"
import type { Product, Review } from "@/lib/types"
import { formatPrice } from "@/lib/fetcher"
import { addToCart } from "@/lib/use-cart"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ProductCard } from "@/components/product-card"
import { TryOnDialog } from "@/components/try-on-dialog"

export function ProductDetail({
  product,
  related,
  reviews,
}: {
  product: Product
  related: Product[]
  reviews: Review[]
}) {
  const [size, setSize] = useState<string | null>(product.sizes?.[0] ?? null)
  const [color, setColor] = useState<string | null>(product.colors?.[0] ?? null)
  const [adding, setAdding] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleAdd() {
    if (product.sizes?.length && !size) {
      toast.error("Select a size")
      return
    }
    setAdding(true)
    try {
      await addToCart({ productId: product.id, size: size ?? undefined, color: color ?? undefined })
      toast.success("Added to bag")
    } catch {
      toast.error("Could not add to bag")
    } finally {
      setAdding(false)
    }
  }

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch("/api/saved-looks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, title: product.title, imageUrl: product.images?.[0] }),
      })
      if (!res.ok) throw new Error()
      toast.success("Saved to your looks")
    } catch {
      toast.error("Could not save")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-8 md:grid-cols-2">
        {/* Gallery */}
        <div className="flex flex-col gap-3">
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-border bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.images?.[0] || "/placeholder.svg"}
              alt={product.title}
              className="size-full object-cover"
            />
            {product.trending && (
              <Badge className="absolute left-3 top-3 gap-1 bg-background/90 text-foreground backdrop-blur">
                <Sparkles className="size-3 text-primary" /> Trending
              </Badge>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col gap-5">
          <div>
            <p className="text-sm uppercase tracking-wide text-muted-foreground">{product.brand}</p>
            <h1 className="mt-1 font-serif text-3xl text-balance">{product.title}</h1>
            <div className="mt-2 flex items-center gap-3">
              <span className="flex items-center gap-1 text-sm">
                <Star className="size-4 fill-primary text-primary" />
                {product.rating} <span className="text-muted-foreground">({product.review_count})</span>
              </span>
              {product.category_name && <span className="text-sm text-muted-foreground">{product.category_name}</span>}
            </div>
          </div>

          <p className="text-2xl font-semibold">{formatPrice(product.price)}</p>
          <p className="leading-relaxed text-muted-foreground">{product.description}</p>

          {product.colors?.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Color: {color}</span>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                      color === c ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:border-foreground/40"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes?.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Size</span>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`min-w-11 rounded-lg border px-3 py-2 text-sm transition-colors ${
                      size === s ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:border-foreground/40"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button onClick={handleAdd} disabled={adding} className="flex-1">
              <ShoppingBag className="mr-2 size-4" /> Add to bag
            </Button>
            <TryOnDialog
              product={product}
              trigger={
                <Button variant="secondary" className="flex-1">
                  <Sparkles className="mr-2 size-4" /> Try it on
                </Button>
              }
            />
            <Button variant="outline" onClick={handleSave} disabled={saving} className="bg-transparent sm:w-11 sm:px-0">
              <Heart className="size-4" />
              <span className="sm:sr-only">Save</span>
            </Button>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Truck className="size-4 text-primary" /> Free shipping over $150
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <RotateCcw className="size-4 text-primary" /> 30-day returns
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className="mt-12">
          <h2 className="font-serif text-2xl">Reviews</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {reviews.map((r) => (
              <div key={r.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{r.author}</span>
                  <span className="flex items-center gap-0.5">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="size-3.5 fill-primary text-primary" />
                    ))}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{r.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="font-serif text-2xl">You may also like</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
