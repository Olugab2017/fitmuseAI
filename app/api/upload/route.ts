import { type NextRequest, NextResponse } from "next/server"
import { uploadImage } from "@/lib/blob"
import { getCurrentUser } from "@/lib/auth"
import { query } from "@/lib/db"

export const maxDuration = 30

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const form = await req.formData()
  const file = form.get("file")
  const prefix = (form.get("prefix") as string) || "uploads"
  const saveAsSelfie = form.get("saveAsSelfie") === "true"

  if (!(file instanceof Blob)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 })
  }
  if (file.size > 8 * 1024 * 1024) {
    return NextResponse.json({ error: "File too large (max 8MB)" }, { status: 400 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const path = await uploadImage(buffer, {
    prefix: `${prefix}/${user.id}`,
    contentType: file.type || "image/jpeg",
  })

  if (saveAsSelfie) {
    await query(`UPDATE users SET selfie_url = $1 WHERE id = $2`, [path, user.id])
  }

  return NextResponse.json({ path })
}
