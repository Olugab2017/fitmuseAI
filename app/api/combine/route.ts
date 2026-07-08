import { type NextRequest, NextResponse } from "next/server"
import { combineOutfit } from "@/lib/ai"
import { uploadDataUrl, readImageInput } from "@/lib/blob"
import { getCurrentUser } from "@/lib/auth"
import { query } from "@/lib/db"

export const maxDuration = 120

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { garmentUrl, prompt } = await req.json()
  if (!garmentUrl) return NextResponse.json({ error: "Missing garmentUrl" }, { status: 400 })

  const stylePrompt =
    prompt ||
    `Style it for someone with a ${user.style_keywords?.join(", ") || "modern minimal"} aesthetic` +
      (user.recommended_colors?.length ? `, using complementary colors like ${user.recommended_colors.join(", ")}` : "")

  try {
    const garment = await readImageInput(garmentUrl, req.nextUrl.origin)
    const dataUrl = await combineOutfit(garment, stylePrompt)
    const resultUrl = await uploadDataUrl(dataUrl, `combine/${user.id}`)

    await query(
      `INSERT INTO try_on_history (user_id, source_image_url, result_image_url, label)
       VALUES ($1, $2, $3, $4)`,
      [user.id, garmentUrl, resultUrl, "Styled with your item"],
    )

    return NextResponse.json({ resultUrl })
  } catch (err) {
    console.log("[v0] combine error:", (err as Error).message)
    return NextResponse.json({ error: "Outfit styling failed. Please try again." }, { status: 500 })
  }
}
