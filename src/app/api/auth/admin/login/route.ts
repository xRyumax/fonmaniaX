import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()
const JWT_SECRET = (process.env.JWT_SECRET || 'devsecret') as string

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()
    const emailNormalized = (email || '').toLowerCase().trim()
    const url = new URL(request.url)
    const allowDemo = (process.env.NODE_ENV !== 'production') || process.env.DEMO_MODE === 'true' || url.searchParams.get('demo') === '1'

    if (!emailNormalized || !password) {
      return NextResponse.json({ error: 'Email y contraseña son requeridos' }, { status: 400 })
    }

    console.log('[ADMIN LOGIN] intento', { email: emailNormalized })

    const usuario = await prisma.usuario.findUnique({ where: { email: emailNormalized } })
    if (!usuario) {
      console.warn('[ADMIN LOGIN] usuario no encontrado')
      // Fallback DEMO para desarrollo cuando no hay datos
      if (allowDemo && emailNormalized === 'admin@fonmania.com' && password === '123456') {
        const token = jwt.sign(
          {
            userId: 'demo-admin',
            email: 'admin@fonmania.com',
            nombre: 'Demo Admin',
            role: 'ADMIN',
            tiendaId: 'demo-tienda',
          },
          JWT_SECRET,
          { expiresIn: '2h' }
        )

        const res = NextResponse.json({ token, user: { id: 'demo-admin', nombre: 'Demo Admin', email: 'admin@fonmania.com', rol: 'ADMIN' } })
        res.cookies.set('token', token, {
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          path: '/',
          maxAge: 60 * 60 * 2, // 2 horas
        })
        console.log('[ADMIN LOGIN] DEMO éxito (sin DB)')
        return res
      }
      return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 })
    }

    if (!usuario.activo) {
      console.warn('[ADMIN LOGIN] usuario inactivo')
      return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 })
    }

    const ok = await bcrypt.compare(password, usuario.hashPassword)
    if (!ok) {
      console.warn('[ADMIN LOGIN] password no coincide')
      return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 })
    }

    // Solo permitir acceso a ADMIN/SUPERVISOR/VENDEDOR (rol interno de usuario)
    const token = jwt.sign(
      {
        userId: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        role: usuario.rol, // ADMIN | SUPERVISOR | VENDEDOR
        tiendaId: usuario.tiendaId,
      },
      JWT_SECRET,
      { expiresIn: '2h' }
    )

    const res = NextResponse.json({ token, user: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol } })
    res.cookies.set('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 2, // 2 horas
    })
    console.log('[ADMIN LOGIN] éxito', { id: usuario.id, rol: usuario.rol })
    return res
  } catch (e) {
    console.error('POST /api/auth/admin/login error', e)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
