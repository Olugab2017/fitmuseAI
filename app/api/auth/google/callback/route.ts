import { NextResponse } from "next/server"
import { createUser, getUserByEmail } from "@/lib/auth"
import { createSession } from "@/lib/session"

export async function GET(req: Request) {
  const url = new URL(req.url)
  const code = url.searchParams.get("code")
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET

  if (!code || !clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/login?error=google_failed", req.url))
  }

  try {
    const redirectUri = `${url.origin}/api/auth/google/callback`
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    })
    const tokens = await tokenRes.json()
    if (!tokens.access_token) {
      return NextResponse.redirect(new URL("/login?error=google_failed", req.url))
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    })
    const profile = await profileRes.json()
    if (!profile.email) {
      return NextResponse.redirect(new URL("/login?error=google_failed", req.url))
    }

    let user = await getUserByEmail(profile.email)
    if (!user) {
      const created = await createUser({
        email: profile.email,
        name: profile.name ?? profile.email.split("@")[0],
        provider: "google",
        avatarUrl: profile.picture ?? null,
      })
      user = { ...created, password_hash: null }
    }

    await createSession({ userId: user.id, email: user.email })
    const dest = user.style_summary ? "/feed" : "/onboarding"
    return NextResponse.redirect(new URL(dest, req.url))
  } catch (err) {
    console.error("[v0] google callback error", err)
    return NextResponse.redirect(new URL("/login?error=google_failed", req.url))
  }
}
