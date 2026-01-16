import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()
const JWT_SECRET = process.env.JWT_SECRET as string

if (!JWT_SECRET) {
  throw new Error('La variable de entorno JWT_SECRET no está definida.')
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const name = body.name ?? 'Admin Fonmania'
    const email = body.email ?? 'admin@fonmania.local'
    const password = body.password ?? 'Admin123!'

    // Asegurar tienda por defecto
    let tienda = await prisma.tienda.findFirst({ where: { nombre: 'Tienda Principal' } })
    if (!tienda) {
      tienda = await prisma.tienda.create({
        data: {
          nombre: 'Tienda Principal',
          direccion: 'S/D',
          telefono: '000000000',
        },
      })
    }

    const existing = await prisma.usuario.findUnique({ where: { email } })
    const hashPassword = await bcrypt.hash(password, 10)

    const usuario = existing
      ? await prisma.usuario.update({
          where: { email },
          data: { nombre: name, hashPassword, rol: 'ADMIN', activo: true, tiendaId: tienda.id },
        })
      : await prisma.usuario.create({
          data: { nombre: name, email, hashPassword, rol: 'ADMIN', activo: true, tiendaId: tienda.id },
        })

    const token = jwt.sign(
      { userId: usuario.id, email: usuario.email, nombre: usuario.nombre, role: 'ADMIN' },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    const res = NextResponse.json({ token, usuario: { id: usuario.id, email: usuario.email, nombre: usuario.nombre, rol: usuario.rol } })
    res.cookies.set('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })
    return res
  } catch (e) {
    console.error('upsert-admin error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
