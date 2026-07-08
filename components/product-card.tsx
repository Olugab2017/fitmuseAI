"use client"

import Link from "next/link"
import { Star, Sparkles } from "lucide-react"
import type { Product } from "@/lib/types"
import { formatPrice } from "@/lib/fetcher"
import { Badge } from "@/components/ui/badge"

export function ProductCard({ product, reason }: { product: Product; reason?: string }) {
  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border/60 bg-card transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images?.[0] || "/placeholder.svg"}
          alt={product.title}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.trending && (
          <Badge className="absolute left-2 top-2 gap-1 bg-background/90 text-foreground backdrop-blur">
            <Sparkles className="size-3 text-primary" /> Trending
          </Badge>
        )}
        {reason && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent p-2.5 pt-6">
            <span className="text-xs font-medium text-foreground">{reason}</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.brand}</p>
          <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
            <Star className="size-3 fill-primary text-primary" />
            {product.rating}
          </span>
        </div>
        <h3 className="line-clamp-1 text-sm font-medium text-pretty">{product.title}</h3>
        <p className="mt-auto pt-1 text-sm font-semibold">{formatPrice(product.price)}</p>
      </div>
    </Link>
  )
}
