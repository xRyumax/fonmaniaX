import { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = (process.env.JWT_SECRET || 'devsecret') as string

export type JwtPayload = {
  userId: string
  email?: string
  nombre?: string
  role?: string
  iat?: number
  exp?: number
}

export function getTokenFromRequest(req: NextRequest): string | null {
  const auth = req.headers.get('authorization') || ''
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7) : null
  const cookieToken = req.cookies.get('token')?.value
  return bearer || cookieToken || null
}

export function verifyJwt(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload
  } catch {
    return null
  }
}

export function requireAuth(req: NextRequest): JwtPayload | null {
  const token = getTokenFromRequest(req)
  if (!token) return null
  return verifyJwt(token)
}

export function requireAdmin(req: NextRequest): JwtPayload | null {
  const payload = requireAuth(req)
  if (!payload) return null
  if (payload.role !== 'ADMIN') return null
  return payload
}

export function requireCustomer(req: NextRequest): JwtPayload | null {
  const payload = requireAuth(req)
  if (!payload) return null
  if (payload.role !== 'CUSTOMER') return null
  return payload
}
