import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { query } from "@/lib/db"
import type { TryOnRecord } from "@/lib/types"

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const res = await query<TryOnRecord>(
    `SELECT id, user_id, product_id, source_image_url, result_image_url, label, created_at
     FROM try_on_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
    [user.id],
  )
  return NextResponse.json({ history: res.rows })
}
