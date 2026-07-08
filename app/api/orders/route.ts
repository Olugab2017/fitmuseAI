import { type NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { query, withConnection } from "@/lib/db"
import type { Order, OrderItem } from "@/lib/types"

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const res = await query<Order>(
    `SELECT id, user_id, status, subtotal::float8 AS subtotal, shipping::float8 AS shipping,
            total::float8 AS total, shipping_name, shipping_address, shipping_city, shipping_zip,
            shipping_country, payment_method, items, created_at
     FROM orders WHERE user_id = $1 ORDER BY created_at DESC`,
    [user.id],
  )
  return NextResponse.json({ orders: res.rows })
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { shipping: ship, paymentMethod } = await req.json()

  try {
    const order = await withConnection(async (client) => {
    const cartRes = await client.query(
      `SELECT ci.product_id, ci.quantity, p.title, p.price::float8 AS price, p.images
       FROM cart_items ci JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = $1 AND ci.saved_for_later = false`,
      [user.id],
    )
    if (cartRes.rows.length === 0) throw new Error("Cart is empty")

    const items: OrderItem[] = cartRes.rows.map((r: any) => ({
      product_id: r.product_id,
      title: r.title,
      price: r.price,
      quantity: r.quantity,
      image: r.images?.[0] ?? null,
    }))
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
    const shippingCost = subtotal > 150 ? 0 : 12
    const total = subtotal + shippingCost

    const orderRes = await client.query(
      `INSERT INTO orders (user_id, status, subtotal, shipping, total, shipping_name, shipping_address,
        shipping_city, shipping_zip, shipping_country, payment_method, items)
       VALUES ($1, 'processing', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id, created_at`,
      [
        user.id,
        subtotal,
        shippingCost,
        total,
        ship?.name ?? null,
        ship?.address ?? null,
        ship?.city ?? null,
        ship?.zip ?? null,
        ship?.country ?? null,
        paymentMethod ?? "card",
        JSON.stringify(items),
      ],
    )

    await client.query(`DELETE FROM cart_items WHERE user_id = $1 AND saved_for_later = false`, [user.id])

    return { id: orderRes.rows[0].id, subtotal, shipping: shippingCost, total, items }
  })

    return NextResponse.json({ order })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not place order"
    const status = message === "Cart is empty" ? 400 : 500
    if (status === 500) console.log("[v0] order error:", message)
    return NextResponse.json({ error: message }, { status })
  }
}
