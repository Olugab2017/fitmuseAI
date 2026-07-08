"use client"

import useSWR from "swr"
import { fetcher } from "@/lib/fetcher"
import { useUser } from "@/lib/use-user"
import { SelfieAnalyzer } from "@/components/selfie-analyzer"
import { StyleProfileCard } from "@/components/feed/style-profile-card"
import { ProductCard } from "@/components/product-card"
import { Skeleton } from "@/components/ui/skeleton"
import type { Product } from "@/lib/types"

interface FeedItem {
  product: Product
  reason: string
}

export function FeedClient() {
  const { user, isLoading: userLoading, mutate } = useUser()
  const { data, isLoading } = useSWR<{ feed: FeedItem[]; onboarded: boolean }>("/api/feed", fetcher)

  if (userLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    )
  }

  if (user && !user.onboarded) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center px-4 py-12 sm:px-6">
        <SelfieAnalyzer onComplete={() => mutate()} />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="font-serif text-3xl font-semibold tracking-tight">
          Curated for {user?.name?.split(" ")[0] || "you"}
        </h1>
        <p className="text-sm text-muted-foreground">Looks chosen to match your shape, coloring, and taste.</p>
      </div>

      {user && (
        <div className="mb-8">
          <StyleProfileCard user={user} />
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[3/4] w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {data?.feed.map(({ product, reason }) => (
            <ProductCard key={product.id} product={product} reason={reason} />
          ))}
        </div>
      )}
    </div>
  )
}
