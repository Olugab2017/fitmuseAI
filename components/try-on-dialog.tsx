"use client"

import { useState } from "react"
import Image from "next/image"
import { Sparkles, Upload, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useUser } from "@/lib/use-user"
import { imageSrc } from "@/lib/image-src"
import type { Product } from "@/lib/types"

export function TryOnDialog({
  product,
  trigger,
}: {
  product: Product
  trigger: React.ReactNode
}) {
  const { user, mutate } = useUser()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  const selfiePath = user?.selfie_url ?? null

  async function uploadSelfie(file: File) {
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append("file", file)
      fd.append("prefix", "selfies")
      fd.append("saveAsSelfie", "true")
      const res = await fetch("/api/upload", { method: "POST", body: fd })
      if (!res.ok) throw new Error("Upload failed")
      await mutate()
      toast.success("Photo uploaded")
    } catch {
      toast.error("Could not upload photo")
    } finally {
      setUploading(false)
    }
  }

  async function runTryOn() {
    if (!selfiePath) {
      toast.error("Add a photo of yourself first")
      return
    }
    setLoading(true)
    setResultUrl(null)
    try {
      const res = await fetch("/api/tryon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Try-on failed")
      setResultUrl(data.resultUrl)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Try-on failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger as React.ReactElement} />
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Virtual Try-On</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/40 p-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
              <Image src={imageSrc(product.images?.[0])} alt={product.title} fill className="object-cover" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{product.title}</p>
              <p className="text-xs text-muted-foreground">{product.brand}</p>
            </div>
          </div>

          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-border bg-muted">
            {resultUrl ? (
              <Image src={imageSrc(resultUrl) || "/placeholder.svg"} alt="Try-on result" fill className="object-cover" />
            ) : selfiePath ? (
              <Image
                src={imageSrc(selfiePath) || "/placeholder.svg"}
                alt="Your photo"
                fill
                className="object-cover opacity-60"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                <Upload className="size-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Add a full-body photo to see this on you</p>
              </div>
            )}
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/80 backdrop-blur-sm">
                <Sparkles className="size-7 animate-pulse text-primary" />
                <p className="text-sm font-medium">Generating your look…</p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-4 py-2 text-sm font-medium hover:bg-muted">
              <Upload className="size-4" />
              {selfiePath ? "Change photo" : "Upload your photo"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) uploadSelfie(f)
                }}
              />
            </label>
            <Button onClick={runTryOn} disabled={loading || uploading || !selfiePath} className="w-full">
              {resultUrl ? <RefreshCw className="mr-2 size-4" /> : <Sparkles className="mr-2 size-4" />}
              {resultUrl ? "Try again" : "Try it on"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
