import { NextResponse } from "next/server"
import { getPersonalizedFeed } from "@/lib/products"
import { getCurrentUser } from "@/lib/auth"

export async function GET() {
  const user = await getCurrentUser()
  const feed = await getPersonalizedFeed({
    keywords: user?.style_keywords ?? null,
    colors: user?.recommended_colors ?? null,
  })
  return NextResponse.json({ feed, onboarded: user?.onboarded ?? false })
}
