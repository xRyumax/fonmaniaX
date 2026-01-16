import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()
// En desarrollo, usar un secreto por defecto para no bloquear el flujo
const JWT_SECRET = (process.env.JWT_SECRET || 'devsecret') as string

export async function GET(req: NextRequest) {
  try {
    // Leer token desde Authorization: Bearer <token> o cookie 'token'
    const auth = req.headers.get('authorization') || ''
    const bearer = auth.startsWith('Bearer ') ? auth.slice(7) : null
    const cookieToken = req.cookies.get('token')?.value
    const token = bearer || cookieToken

    if (!token) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    let payload: any
    try {
      payload = jwt.verify(token, JWT_SECRET)
    } catch {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    }

    // Permitir modo demo en desarrollo o cuando DEMO_MODE=true o ?demo=1
    const url = new URL(req.url)
    const allowDemo = (process.env.NODE_ENV !== 'production') || process.env.DEMO_MODE === 'true' || url.searchParams.get('demo') === '1'

    // Intentar resolver como Cliente primero
    const cliente = await prisma.cliente.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, nombre: true }
    })

    if (cliente) {
      return NextResponse.json({
        id: cliente.id,
        email: cliente.email,
        name: cliente.nombre,
        role: 'CUSTOMER',
        type: 'CLIENTE'
      })
    }

    // Si no es cliente, intentar como Usuario (empleado/admin)
    const usuario = await prisma.usuario.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, nombre: true, rol: true }
    })

    if (usuario) {
      return NextResponse.json({
        id: usuario.id,
        email: usuario.email,
        name: usuario.nombre,
        role: usuario.rol,
        type: 'USUARIO'
      })
    }

    // Fallback DEMO: si el token indica un admin demo y no hay usuario real
    if (allowDemo && (payload.userId?.startsWith('demo-') || payload.email === 'admin@fonmania.com') && (payload.role === 'ADMIN' || payload.role === 'SUPERVISOR' || payload.role === 'VENDEDOR')) {
      return NextResponse.json({
        id: payload.userId || 'demo-admin',
        email: payload.email || 'admin@fonmania.com',
        name: payload.nombre || 'Demo Admin',
        role: payload.role || 'ADMIN',
        type: 'USUARIO'
      })
    }

    return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
  } catch (err) {
    console.error('GET /api/me error', err)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
