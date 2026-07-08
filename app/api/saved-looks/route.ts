import { type NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { query } from "@/lib/db"
import type { SavedLook } from "@/lib/types"

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const res = await query<SavedLook>(
    `SELECT id, user_id, product_id, title, image_url, created_at FROM saved_looks
     WHERE user_id = $1 ORDER BY created_at DESC`,
    [user.id],
  )
  return NextResponse.json({ looks: res.rows })
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { productId, title, imageUrl } = await req.json()
  await query(
    `INSERT INTO saved_looks (user_id, product_id, title, image_url) VALUES ($1, $2, $3, $4)`,
    [user.id, productId || null, title || null, imageUrl || null],
  )
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const id = req.nextUrl.searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
  await query(`DELETE FROM saved_looks WHERE id = $1 AND user_id = $2`, [id, user.id])
  return NextResponse.json({ ok: true })
}
