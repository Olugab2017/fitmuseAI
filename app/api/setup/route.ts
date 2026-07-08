import { readFile } from "fs/promises"
import path from "path"
import { NextResponse } from "next/server"
import { query } from "@/lib/db"

// One-time setup endpoint that runs the SQL migration + seed files.
// Visit /api/setup once to provision the database.
export async function GET() {
  try {
    const dir = path.join(process.cwd(), "scripts")
    const files = ["001-setup-schema.sql", "002-seed-data.sql", "003-style-fields.sql"]
    const results: string[] = []
    for (const file of files) {
      const sql = await readFile(path.join(dir, file), "utf8")
      await query(sql)
      results.push(`Ran ${file}`)
    }
    const counts = await query<{ table: string; count: string }>(
      `SELECT 'users' AS table, count(*)::text FROM users
       UNION ALL SELECT 'products', count(*)::text FROM products
       UNION ALL SELECT 'categories', count(*)::text FROM categories`,
    )
    return NextResponse.json({ ok: true, results, counts: counts.rows })
  } catch (err) {
    console.error("[v0] setup error", err)
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 500 })
  }
}
