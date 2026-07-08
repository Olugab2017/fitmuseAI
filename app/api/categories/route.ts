import { NextResponse } from "next/server"
import { query } from "@/lib/db"
import type { Category } from "@/lib/types"

export async function GET() {
  const res = await query<Category>(`SELECT id, name, slug, description FROM categories ORDER BY name`)
  return NextResponse.json({ categories: res.rows })
}
