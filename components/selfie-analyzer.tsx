"use client"

import { useRef, useState } from "react"
import { Camera, Loader2, Sparkles, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { useUser } from "@/lib/use-user"
import type { StyleProfile } from "@/lib/ai"

export function SelfieAnalyzer({ onComplete }: { onComplete?: (profile: StyleProfile) => void }) {
  const { mutate } = useUser()
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [stage, setStage] = useState<"idle" | "uploading" | "analyzing">("idle")

  async function handleFile(file: File) {
    setPreview(URL.createObjectURL(file))
    setStage("uploading")
    try {
      const form = new FormData()
      form.append("file", file)
      form.append("prefix", "selfies")
      const upRes = await fetch("/api/upload", { method: "POST", body: form })
      if (!upRes.ok) throw new Error("Upload failed")
      const { path } = await upRes.json()

      setStage("analyzing")
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selfiePath: path }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Analysis failed")

      await mutate()
      toast.success("Your style profile is ready!")
      onComplete?.(data.profile)
    } catch (err) {
      toast.error((err as Error).message)
      setStage("idle")
      setPreview(null)
    }
  }

  const busy = stage !== "idle"

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-6 rounded-2xl border border-border/60 bg-card p-8 text-center">
      <div className="relative">
        <div className="flex size-32 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-border bg-muted">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview || "/placeholder.svg"} alt="Your selfie" className="size-full object-cover" />
          ) : (
            <Camera className="size-10 text-muted-foreground" />
          )}
        </div>
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-background/70 backdrop-blur-sm">
            <Loader2 className="size-7 animate-spin text-primary" />
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <h2 className="font-serif text-2xl font-semibold">
          {stage === "analyzing"
            ? "Reading your style…"
            : stage === "uploading"
              ? "Uploading…"
              : "Discover your style DNA"}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {busy
            ? "Our AI is analyzing your coloring, shape, and the looks that will flatter you most."
            : "Upload a clear, well-lit selfie. We'll analyze your features and personalize everything."}
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) handleFile(f)
        }}
      />
      <Button onClick={() => inputRef.current?.click()} disabled={busy} className="w-full" size="lg">
        {busy ? (
          <>
            <Loader2 className="mr-2 size-4 animate-spin" /> Working…
          </>
        ) : preview ? (
          <>
            <RefreshCw className="mr-2 size-4" /> Try another photo
          </>
        ) : (
          <>
            <Sparkles className="mr-2 size-4" /> Upload selfie
          </>
        )}
      </Button>
      <p className="text-xs text-muted-foreground">Your photo is stored securely and only used to style your feed.</p>
    </div>
  )
}
