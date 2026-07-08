import { SignJWT, jwtVerify } from "jose"
import { cookies } from "next/headers"

const COOKIE_NAME = "fitmuse_session"
const encoder = new TextEncoder()

function getSecret() {
  const secret = process.env.SESSION_SECRET || process.env.BETTER_AUTH_SECRET
  if (!secret) {
    throw new Error("SESSION_SECRET is not set")
  }
  return encoder.encode(secret)
}

export interface SessionPayload {
  userId: number
  email: string
}

export async function createSession(payload: SessionPayload) {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecret())

  const store = await cookies()
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  })
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies()
  const token = store.get(COOKIE_NAME)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, getSecret())
    return { userId: payload.userId as number, email: payload.email as string }
  } catch {
    return null
  }
}

export async function destroySession() {
  const store = await cookies()
  store.delete(COOKIE_NAME)
}
