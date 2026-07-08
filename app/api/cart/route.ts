import { type NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { query } from "@/lib/db"
import type { CartItem } from "@/lib/types"

async function getCart(userId: number) {
  const res = await query<CartItem & Record<string, unknown>>(
    `SELECT ci.id, ci.user_id, ci.product_id, ci.quantity, ci.size, ci.color, ci.saved_for_later,
            p.title, p.slug, p.price::float8 AS price, p.images, p.brand
     FROM cart_items ci JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = $1 ORDER BY ci.created_at DESC`,
    [userId],
  )
  return res.rows.map((r) => ({
    id: r.id,
    user_id: r.user_id,
    product_id: r.product_id,
    quantity: r.quantity,
    size: r.size,
    color: r.color,
    saved_for_later: r.saved_for_later,
    product: {
      id: r.product_id,
      title: r.title,
      slug: r.slug,
      price: r.price,
      images: r.images,
      brand: r.brand,
    },
  }))
}

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  return NextResponse.json({ items: await getCart(user.id) })
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { productId, size, color, quantity } = await req.json()
  if (!productId) return NextResponse.json({ error: "Missing productId" }, { status: 400 })

  await query(
    `INSERT INTO cart_items (user_id, product_id, quantity, size, color, saved_for_later)
     VALUES ($1, $2, $3, $4, $5, false)
     ON CONFLICT (user_id, product_id, size, color, saved_for_later)
     DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
    [user.id, productId, quantity || 1, size || null, color || null],
  )
  return NextResponse.json({ items: await getCart(user.id) })
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { id, quantity, savedForLater } = await req.json()
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  if (typeof quantity === "number") {
    if (quantity <= 0) {
      await query(`DELETE FROM cart_items WHERE id = $1 AND user_id = $2`, [id, user.id])
    } else {
      await query(`UPDATE cart_items SET quantity = $1 WHERE id = $2 AND user_id = $3`, [quantity, id, user.id])
    }
  }
  if (typeof savedForLater === "boolean") {
    await query(`UPDATE cart_items SET saved_for_later = $1 WHERE id = $2 AND user_id = $3`, [
      savedForLater,
      id,
      user.id,
    ])
  }
  return NextResponse.json({ items: await getCart(user.id) })
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const id = req.nextUrl.searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
  await query(`DELETE FROM cart_items WHERE id = $1 AND user_id = $2`, [id, user.id])
  return NextResponse.json({ items: await getCart(user.id) })
}
