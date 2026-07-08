import { NextResponse } from "next/server"
import { createUser, getUserByEmail, hashPassword } from "@/lib/auth"
import { createSession } from "@/lib/session"

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json()
    if (!email || !password || !name) {
      return NextResponse.json({ error: "Name, email and password are required." }, { status: 400 })
    }
    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 })
    }
    const existing = await getUserByEmail(email)
    if (existing) {
      return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 })
    }
    const passwordHash = await hashPassword(password)
    const user = await createUser({ email, name, passwordHash, provider: "email" })
    await createSession({ userId: user.id, email: user.email })
    return NextResponse.json({ user })
  } catch (err) {
    console.error("[v0] signup error", err)
    return NextResponse.json({ error: "Something went wrong creating your account." }, { status: 500 })
  }
}
