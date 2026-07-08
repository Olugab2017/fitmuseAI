import { NextResponse } from "next/server"
import { getUserByEmail, verifyPassword } from "@/lib/auth"
import { createSession } from "@/lib/session"

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 })
    }
    const user = await getUserByEmail(email)
    if (!user || !user.password_hash) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 })
    }
    const valid = await verifyPassword(password, user.password_hash)
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 })
    }
    await createSession({ userId: user.id, email: user.email })
    const { password_hash, ...safe } = user
    return NextResponse.json({ user: safe })
  } catch (err) {
    console.error("[v0] login error", err)
    return NextResponse.json({ error: "Something went wrong signing in." }, { status: 500 })
  }
}
