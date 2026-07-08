import bcrypt from "bcryptjs"
import { query } from "./db"
import { getSession } from "./session"
import type { User } from "./types"

const USER_COLUMNS = `id, email, name, provider, avatar_url, selfie_url, body_type, skin_tone,
  recommended_colors, style_keywords, style_summary, fit_advice,
  preferred_size, budget, onboarded, created_at`

function parseJsonArray(value: unknown): string[] | null {
  if (value == null) return null
  if (Array.isArray(value)) return value as string[]
  try {
    const parsed = JSON.parse(value as string)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

function hydrate<T>(row: T | undefined): T | null {
  if (!row) return null
  const r = row as Record<string, unknown>
  return {
    ...r,
    recommended_colors: parseJsonArray(r.recommended_colors),
    style_keywords: parseJsonArray(r.style_keywords),
  } as T
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export async function getUserByEmail(
  email: string,
): Promise<(User & { password_hash: string | null }) | null> {
  const res = await query<User & { password_hash: string | null }>(
    `SELECT ${USER_COLUMNS}, password_hash FROM users WHERE email = $1`,
    [email.toLowerCase()],
  )
  return hydrate(res.rows[0]) as (User & { password_hash: string | null }) | null
}

export async function getUserById(id: number): Promise<User | null> {
  const res = await query<User>(`SELECT ${USER_COLUMNS} FROM users WHERE id = $1`, [id])
  return hydrate(res.rows[0])
}

export async function createUser(opts: {
  email: string
  name: string
  passwordHash?: string | null
  provider?: "email" | "google"
  avatarUrl?: string | null
}): Promise<User> {
  const res = await query<User>(
    `INSERT INTO users (email, name, password_hash, provider, avatar_url)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${USER_COLUMNS}`,
    [opts.email.toLowerCase(), opts.name, opts.passwordHash ?? null, opts.provider ?? "email", opts.avatarUrl ?? null],
  )
  return res.rows[0]
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession()
  if (!session) return null
  return getUserById(session.userId)
}
