import { query } from "./db"
import type { Product, Review } from "./types"

const PRODUCT_COLUMNS = `p.id, p.title, p.slug, p.description, p.price::float8 AS price, p.brand,
  p.category_id, c.name AS category_name, p.images, p.sizes, p.colors, p.tags,
  p.rating::float8 AS rating, p.review_count, p.trending`

export async function getProducts(opts?: { category?: string; q?: string; limit?: number }): Promise<Product[]> {
  const clauses: string[] = []
  const params: unknown[] = []
  if (opts?.category) {
    params.push(opts.category)
    clauses.push(`c.slug = $${params.length}`)
  }
  if (opts?.q) {
    params.push(`%${opts.q}%`)
    clauses.push(`(p.title ILIKE $${params.length} OR p.description ILIKE $${params.length} OR p.brand ILIKE $${params.length})`)
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : ""
  const limit = opts?.limit ? `LIMIT ${Math.min(opts.limit, 100)}` : ""
  const res = await query<Product>(
    `SELECT ${PRODUCT_COLUMNS} FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     ${where} ORDER BY p.trending DESC, p.rating DESC ${limit}`,
    params,
  )
  return res.rows
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const res = await query<Product>(
    `SELECT ${PRODUCT_COLUMNS} FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.slug = $1`,
    [slug],
  )
  return res.rows[0] ?? null
}

export async function getProductById(id: number): Promise<Product | null> {
  const res = await query<Product>(
    `SELECT ${PRODUCT_COLUMNS} FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.id = $1`,
    [id],
  )
  return res.rows[0] ?? null
}

export async function getReviews(productId: number): Promise<Review[]> {
  const res = await query<Review>(
    `SELECT id, product_id, author, rating, body, created_at FROM reviews WHERE product_id = $1 ORDER BY created_at DESC`,
    [productId],
  )
  return res.rows
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const res = await query<Product>(
    `SELECT ${PRODUCT_COLUMNS} FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.id <> $1 AND (p.category_id = $2 OR p.tags && $3)
     ORDER BY (p.category_id = $2) DESC, p.rating DESC
     LIMIT $4`,
    [product.id, product.category_id, product.tags ?? [], limit],
  )
  return res.rows
}

/**
 * Personalized feed: scores products against the user's style keywords, recommended colors,
 * and recommended categories. Falls back to trending products for un-onboarded users.
 */
export async function getPersonalizedFeed(opts: {
  keywords?: string[] | null
  colors?: string[] | null
}): Promise<{ product: Product; reason: string }[]> {
  const products = await getProducts({ limit: 50 })
  const keywords = (opts.keywords ?? []).map((k) => k.toLowerCase())
  const colors = (opts.colors ?? []).map((c) => c.toLowerCase())

  const scored = products.map((product) => {
    let score = product.trending ? 1 : 0
    score += product.rating - 4
    const haystack = [...(product.tags ?? []), ...(product.colors ?? []), product.title, product.brand ?? ""]
      .join(" ")
      .toLowerCase()
    const matchedKeywords = keywords.filter((k) => haystack.includes(k))
    const matchedColors = colors.filter((c) => haystack.includes(c))
    score += matchedKeywords.length * 3
    score += matchedColors.length * 2

    let reason = "Trending pick for you"
    if (matchedKeywords.length) reason = `Matches your ${matchedKeywords[0]} style`
    else if (matchedColors.length) reason = `In your color ${matchedColors[0]}`
    else if (product.trending) reason = "Trending right now"

    return { product, reason, score }
  })

  return scored.sort((a, b) => b.score - a.score).map(({ product, reason }) => ({ product, reason }))
}
