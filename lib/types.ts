export interface User {
  id: number
  email: string
  name: string | null
  provider: "email" | "google"
  avatar_url: string | null
  selfie_url: string | null
  body_type: string | null
  skin_tone: string | null
  recommended_colors: string[] | null
  style_keywords: string[] | null
  style_summary: string | null
  fit_advice: string | null
  preferred_size: string | null
  budget: string | null
  onboarded: boolean
  created_at: string
}

export interface Category {
  id: number
  name: string
  slug: string
  description: string | null
}

export interface Product {
  id: number
  title: string
  slug: string
  description: string | null
  price: number
  brand: string | null
  category_id: number | null
  category_name?: string | null
  images: string[]
  sizes: string[]
  colors: string[]
  tags: string[]
  rating: number
  review_count: number
  trending: boolean
}

export interface Review {
  id: number
  product_id: number
  author: string
  rating: number
  body: string | null
  created_at: string
}

export interface Recommendation {
  id: number
  user_id: number
  product_id: number
  reason: string | null
  score: number
  product?: Product
}

export interface SavedLook {
  id: number
  user_id: number
  product_id: number | null
  title: string | null
  image_url: string | null
  created_at: string
}

export interface TryOnRecord {
  id: number
  user_id: number
  product_id: number | null
  source_image_url: string | null
  result_image_url: string
  label: string | null
  created_at: string
}

export interface CartItem {
  id: number
  user_id: number
  product_id: number
  quantity: number
  size: string | null
  color: string | null
  saved_for_later: boolean
  product?: Product
}

export interface OrderItem {
  product_id: number
  title: string
  price: number
  quantity: number
  image: string | null
}

export interface Order {
  id: number
  user_id: number
  status: "processing" | "shipped" | "delivered" | "cancelled"
  subtotal: number
  shipping: number
  total: number
  shipping_name: string | null
  shipping_address: string | null
  shipping_city: string | null
  shipping_zip: string | null
  shipping_country: string | null
  payment_method: string | null
  items: OrderItem[]
  created_at: string
}

export type AppMode = "upload" | "feed" | "shopping" | "tryon"
