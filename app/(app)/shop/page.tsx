import { getProducts } from "@/lib/products"
import { query } from "@/lib/db"
import type { Category } from "@/lib/types"
import { ShopClient } from "@/components/shop/shop-client"

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>
}) {
  const { category, q } = await searchParams
  const [products, cats] = await Promise.all([
    getProducts({ category, q }),
    query<Category>(`SELECT id, name, slug, description FROM categories ORDER BY name`),
  ])
  return <ShopClient products={products} categories={cats.rows} activeCategory={category ?? null} query={q ?? ""} />
}
