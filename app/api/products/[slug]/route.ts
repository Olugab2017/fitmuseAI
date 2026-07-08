import { type NextRequest, NextResponse } from "next/server"
import { getProductBySlug, getReviews } from "@/lib/products"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const reviews = await getReviews(product.id)
  return NextResponse.json({ product, reviews })
}
