import { type NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { query } from "@/lib/db"

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { name, preferredSize, budget } = await req.json()
  await query(
    `UPDATE users SET name = COALESCE($1, name), preferred_size = COALESCE($2, preferred_size),
       budget = COALESCE($3, budget), updated_at = now() WHERE id = $4`,
    [name ?? null, preferredSize ?? null, budget ?? null, user.id],
  )
  return NextResponse.json({ ok: true })
}
