import Link from "next/link"
import { Sparkles, Camera, Wand2, ShoppingBag } from "lucide-react"

const STEPS = [
  { icon: Camera, title: "Snap a selfie", body: "Our AI reads your body shape, skin tone, and coloring in seconds." },
  { icon: Sparkles, title: "Get your feed", body: "A personalized, Pinterest-style wall of looks chosen just for you." },
  { icon: Wand2, title: "Try it on", body: "Virtually wear any piece on your own photo before you buy." },
  { icon: ShoppingBag, title: "Shop the look", body: "Add to cart and check out — styled head to toe with confidence." },
]

export function Landing() {
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="size-4" />
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight">FitMuse</span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">
            Get Signed in
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Get started
          </Link>
        </div>
      </header>

      <section className="relative mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="size-3" /> AI Personal Stylist
            </span>
            <h1 className="text-balance font-serif text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Fashion that finally fits <span className="text-primary">you</span>.
            </h1>
            <p className="max-w-md text-pretty text-lg leading-relaxed text-muted-foreground">
              FitMuse analyzes your unique look and builds a personalized shopping experience — complete with
              true-to-you virtual try-on. No more guessing.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/signup"
                className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Build my style profile
              </Link>
              <Link
                href="/login"
                className="rounded-lg border border-border px-6 py-3 text-sm font-semibold hover:bg-muted"
              >
                I have an account
              </Link>
            </div>
          </div>

          <div className="relative grid grid-cols-2 gap-4">
            {["/looks/look-1.png", "/looks/look-2.png", "/looks/look-3.png", "/products/wool-coat.png"].map((src, i) => (
              <div
                key={src}
                className={`overflow-hidden rounded-2xl border border-border/60 ${i % 2 === 1 ? "mt-8" : ""}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src || "/placeholder.svg"} alt="Style inspiration" className="aspect-[3/4] size-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border/60 bg-card/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 className="mb-10 text-center font-serif text-3xl font-semibold">How it works</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <div key={s.title} className="flex flex-col gap-3 rounded-xl border border-border/60 bg-background p-5">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <s.icon className="size-5" />
                </span>
                <p className="text-xs font-semibold text-primary">STEP {i + 1}</p>
                <h3 className="text-base font-medium">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
