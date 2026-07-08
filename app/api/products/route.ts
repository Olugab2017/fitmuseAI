import { type NextRequest, NextResponse } from "next/server"
import { getProducts } from "@/lib/products"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const products = await getProducts({
    category: searchParams.get("category") || undefined,
    q: searchParams.get("q") || undefined,
    limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : undefined,
  })
  return NextResponse.json({ products })
}
