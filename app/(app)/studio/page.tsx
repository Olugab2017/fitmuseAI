import { getCurrentUser } from "@/lib/auth"
import { getProducts } from "@/lib/products"
import { StudioClient } from "@/components/studio/studio-client"

export default async function StudioPage() {
  const user = await getCurrentUser()
  const products = await getProducts({ limit: 24 })
  return <StudioClient initialUser={user} products={products} />
}
