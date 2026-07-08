import { Suspense } from "react"
import { AuthShell } from "@/components/auth/auth-shell"
import { AuthForm } from "@/components/auth/auth-form"
import { LoginError } from "@/components/auth/login-error"

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Sign in to pick up where your stylist left off.">
      <Suspense fallback={null}>
        <LoginError />
      </Suspense>
      <AuthForm mode="login" />
    </AuthShell>
  )
}
