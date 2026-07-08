import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { Landing } from "@/components/landing"

export default async function Page() {
  const session = await getSession()
  if (session) redirect("/feed")
  return <Landing />
}
