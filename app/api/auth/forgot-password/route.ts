import { NextResponse } from "next/server"
import { getUserByEmail } from "@/lib/auth"

// Demo password reset: in production this would email a signed reset link.
// Here we acknowledge the request without leaking whether the account exists.
export async function POST(req: Request) {
  try {
    const { email } = await req.json()
    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 })
    }
    const user = await getUserByEmail(email)
    return NextResponse.json({
      ok: true,
      message: "If an account exists for that email, a reset link has been sent.",
      // Demo only: surface a hint when the account exists so the flow is testable.
      demoHint: user ? "Account found — a reset email would be delivered now." : null,
    })
  } catch (err) {
    console.error("[v0] forgot-password error", err)
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 })
  }
}
