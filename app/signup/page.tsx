import { AuthShell } from "@/components/auth/auth-shell"
import { AuthForm } from "@/components/auth/auth-form"

export default function SignupPage() {
  return (
    <AuthShell title="Create your account" subtitle="Build your AI style profile in under a minute.">
      <AuthForm mode="signup" />
    </AuthShell>
  )
}
