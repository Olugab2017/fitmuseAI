import { notFound } from "next/navigation"
import { getProductBySlug, getRelatedProducts, getReviews } from "@/lib/products"
import { ProductDetail } from "@/components/product/product-detail"

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()
  const [related, reviews] = await Promise.all([getRelatedProducts(product), getReviews(product.id)])
  return <ProductDetail product={product} related={related} reviews={reviews} />
}
