"use client"

import { useState } from "react"
import useSWR from "swr"
import Image from "next/image"
import { Sparkles, Upload, Wand2, Shirt, History } from "lucide-react"
import { toast } from "sonner"
import type { Product, User, TryOnRecord } from "@/lib/types"
import { fetcher } from "@/lib/fetcher"
import { useUser } from "@/lib/use-user"
import { imageSrc } from "@/lib/image-src"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { SelfieAnalyzer } from "@/components/selfie-analyzer"
import { StyleProfileCard } from "@/components/feed/style-profile-card"
import { ProductCard } from "@/components/product-card"

export function StudioClient({ initialUser, products }: { initialUser: User | null; products: Product[] }) {
  const { user } = useUser(initialUser ?? undefined)

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6">
        <h1 className="font-serif text-3xl">Style Studio</h1>
        <p className="mt-1 text-muted-foreground">Analyze your style, try on pieces, or combine your own wardrobe.</p>
      </div>

      <Tabs defaultValue="analysis">
        <TabsList className="mb-6">
          <TabsTrigger value="analysis">
            <Wand2 className="mr-1.5 size-4" /> Style Analysis
          </TabsTrigger>
          <TabsTrigger value="tryon">
            <Sparkles className="mr-1.5 size-4" /> Virtual Try-On
          </TabsTrigger>
          <TabsTrigger value="combine">
            <Shirt className="mr-1.5 size-4" /> Combine Clothes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analysis">
          {user?.onboarded && user.style_summary ? (
            <div className="flex flex-col gap-4">
              <StyleProfileCard user={user} />
              <details className="rounded-xl border border-border bg-card p-4">
                <summary className="cursor-pointer text-sm font-medium">Re-analyze with a new photo</summary>
                <div className="mt-4">
                  <SelfieAnalyzer />
                </div>
              </details>
            </div>
          ) : (
            <SelfieAnalyzer />
          )}
        </TabsContent>

        <TabsContent value="tryon">
          <TryOnTab products={products} />
        </TabsContent>

        <TabsContent value="combine">
          <CombineTab hasSelfie={!!user?.selfie_url} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function TryOnTab({ products }: { products: Product[] }) {
  const { data: history } = useSWR<TryOnRecord[]>("/api/tryon/history", fetcher)

  return (
    <div className="flex flex-col gap-8">
      {history && history.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 font-serif text-xl">
            <History className="size-4 text-primary" /> Your try-on history
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {history.map((h) => (
              <div key={h.id} className="relative aspect-[3/4] overflow-hidden rounded-xl border border-border bg-muted">
                <Image src={imageSrc(h.result_image_url) || "/placeholder.svg"} alt={h.label || "Try-on"} fill className="object-cover" />
                {h.label && (
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent p-2 text-xs">
                    {h.label}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 font-serif text-xl">Pick a piece to try on</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  )
}

function CombineTab({ hasSelfie }: { hasSelfie: boolean }) {
  const [garmentPath, setGarmentPath] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  async function uploadGarment(file: File) {
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append("file", file)
      fd.append("prefix", "garments")
      const res = await fetch("/api/upload", { method: "POST", body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setGarmentPath(data.path)
      toast.success("Garment uploaded")
    } catch {
      toast.error("Could not upload garment")
    } finally {
      setUploading(false)
    }
  }

  async function combine() {
    if (!hasSelfie) {
      toast.error("Add a photo of yourself in Style Analysis first")
      return
    }
    if (!garmentPath) {
      toast.error("Upload a garment to combine")
      return
    }
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch("/api/combine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ garmentUrl: garmentPath }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResult(data.resultUrl)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not combine")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          Upload a photo of a garment you already own and see it styled on you using AI.
        </p>
        <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card transition-colors hover:border-primary/50">
          {garmentPath ? (
            <Image src={imageSrc(garmentPath) || "/placeholder.svg"} alt="Garment" width={200} height={200} className="size-full rounded-xl object-contain p-4" />
          ) : (
            <>
              <Upload className="size-8 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Upload garment photo</span>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) uploadGarment(f)
            }}
          />
        </label>
        <Button onClick={combine} disabled={loading || uploading || !garmentPath}>
          <Wand2 className="mr-2 size-4" /> Style it on me
        </Button>
      </div>

      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
        {result ? (
          <Image src={imageSrc(result) || "/placeholder.svg"} alt="Combined look" fill className="object-cover" />
        ) : (
          <p className="px-6 text-center text-sm text-muted-foreground">Your styled look will appear here</p>
        )}
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/80 backdrop-blur-sm">
            <Sparkles className="size-7 animate-pulse text-primary" />
            <p className="text-sm font-medium">Styling your look…</p>
          </div>
        )}
      </div>
    </div>
  )
}
