import { type NextRequest, NextResponse } from "next/server"
import { analyzeSelfie } from "@/lib/ai"
import { readImageInput } from "@/lib/blob"
import { getCurrentUser } from "@/lib/auth"
import { query } from "@/lib/db"

export const maxDuration = 60

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { selfiePath } = await req.json()
  if (!selfiePath) return NextResponse.json({ error: "Missing selfiePath" }, { status: 400 })

  try {
    const selfie = await readImageInput(selfiePath, req.nextUrl.origin)
    const profile = await analyzeSelfie(selfie)

    await query(
      `UPDATE users
       SET selfie_url = $1,
           body_type = $2,
           skin_tone = $3,
           recommended_colors = $4,
           style_keywords = $5,
           style_summary = $6,
           fit_advice = $7,
           onboarded = true,
           updated_at = now()
       WHERE id = $8`,
      [
        selfiePath,
        profile.body_type,
        profile.skin_tone,
        JSON.stringify(profile.recommended_colors),
        JSON.stringify(profile.style_keywords),
        profile.summary,
        profile.fit_advice,
        user.id,
      ],
    )

    return NextResponse.json({ profile })
  } catch (err) {
    console.log("[v0] analyze error:", (err as Error).message)
    return NextResponse.json({ error: "Failed to analyze image. Please try a clearer, well-lit photo." }, { status: 500 })
  }
}
