"use client"

import type { User } from "@/lib/types"
import { Palette, Shirt, Sparkles } from "lucide-react"

export function StyleProfileCard({ user }: { user: User }) {
  if (!user.onboarded) return null
  return (
    <div className="rounded-2xl border border-border/60 bg-gradient-to-br from-card to-primary/5 p-5">
      <div className="flex items-center gap-2">
        <Sparkles className="size-4 text-primary" />
        <h2 className="font-serif text-lg font-semibold">Your Style DNA</h2>
      </div>
      {user.style_summary && (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty">{user.style_summary}</p>
      )}
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="flex items-start gap-2">
          <Shirt className="mt-0.5 size-4 text-primary" />
          <div>
            <p className="text-xs text-muted-foreground">Body type</p>
            <p className="text-sm font-medium capitalize">{user.body_type || "—"}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Palette className="mt-0.5 size-4 text-primary" />
          <div>
            <p className="text-xs text-muted-foreground">Undertone</p>
            <p className="text-sm font-medium capitalize">{user.skin_tone || "—"}</p>
          </div>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Your colors</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {(user.recommended_colors ?? []).slice(0, 5).map((c) => (
              <span key={c} className="rounded-full bg-muted px-2 py-0.5 text-xs capitalize">
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
      {user.style_keywords?.length ? (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {user.style_keywords.map((k) => (
            <span key={k} className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary capitalize">
              {k}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  )
}
