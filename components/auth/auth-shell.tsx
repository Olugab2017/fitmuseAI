import type React from "react"
import Link from "next/link"
import Image from "next/image"
import { Sparkles } from "lucide-react"

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <main className="flex min-h-screen flex-col lg:flex-row">
      {/* Brand / editorial panel */}
      <section className="relative hidden flex-1 overflow-hidden lg:block">
        <Image
          src="/looks/look-2.png"
          alt="FitMuse editorial styling"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/10" />
        <div className="absolute bottom-12 left-12 right-12">
          <h2 className="font-heading text-4xl leading-tight text-balance">
            Fashion that finally <span className="gradient-text">understands you</span>.
          </h2>
          <p className="mt-3 max-w-md text-muted-foreground">
            Upload a selfie and let our AI stylist read your tones, build your style DNA, and curate a feed made only for
            you.
          </p>
        </div>
      </section>

      {/* Form panel */}
      <section className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-10 flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg gradient-bg">
              <Sparkles className="size-4 text-primary-foreground" />
            </span>
            <span className="font-heading text-xl">FitMuse AI</span>
          </Link>
          <h1 className="font-heading text-3xl">{title}</h1>
          <p className="mb-8 mt-2 text-sm text-muted-foreground">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  )
}
