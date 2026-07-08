import { getCurrentUser } from "@/lib/auth"
import { ProfileClient } from "@/components/profile/profile-client"

export default async function ProfilePage() {
  const user = await getCurrentUser()
  return <ProfileClient initialUser={user} />
}
