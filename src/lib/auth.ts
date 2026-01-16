"use client"

export type UserRole = 'CUSTOMER' | 'ADMIN' | 'SUPERVISOR' | 'VENDEDOR'
export type UserType = 'CLIENTE' | 'USUARIO'

export interface MeResponse {
  id: string
  email: string | null
  name: string
  role: UserRole
  type: UserType
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return localStorage.getItem('token')
  } catch {
    return null
  }
}

export async function fetchMe(): Promise<MeResponse | null> {
  const token = getToken()
  try {
    if (token) {
      const res = await fetch('/api/me', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      })
      if (res.ok) return (await res.json()) as MeResponse
    }
    // Fallback to cookie-based auth when no token in localStorage or header path failed
    const res2 = await fetch('/api/me', { cache: 'no-store' })
    if (!res2.ok) return null
    return (await res2.json()) as MeResponse
  } catch {
    return null
  }
}
