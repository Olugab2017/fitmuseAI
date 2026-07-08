"use client"

import { useSearchParams } from "next/navigation"

const messages: Record<string, string> = {
  google_not_configured: "Google sign-in isn't configured yet. Use email and password for now.",
  google_failed: "Google sign-in failed. Please try again or use email and password.",
}

export function LoginError() {
  const params = useSearchParams()
  const error = params.get("error")
  if (!error || !messages[error]) return null
  return (
    <p className="mb-4 rounded-md bg-destructive/15 px-3 py-2 text-sm text-destructive" role="alert">
      {messages[error]}
    </p>
  )
}
