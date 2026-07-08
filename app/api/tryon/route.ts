import { type NextRequest, NextResponse } from "next/server"
import { generateTryOn } from "@/lib/ai"
import { uploadDataUrl, readImageInput } from "@/lib/blob"
import { getCurrentUser } from "@/lib/auth"
import { query } from "@/lib/db"
import type { Product } from "@/lib/types"

export const maxDuration = 120

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { productId, selfieUrl: bodySelfie } = await req.json()
  const selfieUrl = bodySelfie || user.selfie_url
  if (!selfieUrl) {
    return NextResponse.json({ error: "Add a selfie first to use virtual try-on." }, { status: 400 })
  }
  if (!productId) return NextResponse.json({ error: "Missing productId" }, { status: 400 })

  const prodRes = await query<Product>(`SELECT id, title, images FROM products WHERE id = $1`, [productId])
  const product = prodRes.rows[0]
  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 })

  const garmentUrl = product.images?.[0]
  if (!garmentUrl) return NextResponse.json({ error: "Product has no image" }, { status: 400 })

  try {
    const [selfie, garment] = await Promise.all([
      readImageInput(selfieUrl, req.nextUrl.origin),
      readImageInput(garmentUrl, req.nextUrl.origin),
    ])

    const dataUrl = await generateTryOn(selfie, garment, product.title)
    const resultUrl = await uploadDataUrl(dataUrl, `tryon/${user.id}`)

    await query(
      `INSERT INTO try_on_history (user_id, product_id, source_image_url, result_image_url, label)
       VALUES ($1, $2, $3, $4, $5)`,
      [user.id, product.id, selfieUrl, resultUrl, product.title],
    )

    return NextResponse.json({ resultUrl })
  } catch (err) {
    console.log("[v0] tryon error:", (err as Error).message)
    return NextResponse.json({ error: "Try-on generation failed. Please try again." }, { status: 500 })
  }
}
