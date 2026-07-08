"use client"

import useSWR from "swr"
import type { User } from "./types"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function useUser(initialUser?: User) {
  const { data, error, isLoading, mutate } = useSWR<{ user: User | null }>("/api/auth/me", fetcher, {
    revalidateOnFocus: false,
    fallbackData: initialUser ? { user: initialUser } : undefined,
  })
  return {
    user: data?.user ?? null,
    isLoading,
    isError: !!error,
    mutate,
  }
}
