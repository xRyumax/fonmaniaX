import { NextResponse } from 'next/server'
import { PrismaClient, Rol } from '@prisma/client'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()
const JWT_SECRET = (process.env.JWT_SECRET || 'devsecret') as string
const ADMIN_SETUP_KEY = process.env.ADMIN_SETUP_KEY // opcional

export async function POST(request: Request) {
  try {
    const { nombre, email, password, tiendaNombre, tiendaId, setupKey } = await request.json()

    if (!nombre || !email || !password) {
      return NextResponse.json({ error: 'nombre, email y password son requeridos' }, { status: 400 })
    }

    // Restringir creación de admins: si ya existe algún ADMIN, requerir clave de setup
    const adminCount = await prisma.usuario.count({ where: { rol: 'ADMIN' } })
    if (adminCount > 0) {
      if (!ADMIN_SETUP_KEY) {
        return NextResponse.json({ error: 'ADMIN_SETUP_KEY no configurada en el servidor' }, { status: 403 })
      }
      if (setupKey !== ADMIN_SETUP_KEY) {
        return NextResponse.json({ error: 'Clave de setup inválida' }, { status: 403 })
      }
    }

    const existing = await prisma.usuario.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'El email ya está registrado como usuario interno' }, { status: 409 })
    }

    const hashPassword = await bcrypt.hash(password, 10)

    // Determinar tienda destino: por id, por nombre, o crear/usar "Tienda Central"
    let targetTiendaId = tiendaId as string | undefined
    if (!targetTiendaId) {
    let tienda

    if (tiendaNombre) {
      tienda = await prisma.tienda.findFirst({
        where: { nombre: tiendaNombre },
      })

      if (!tienda) {
        tienda = await prisma.tienda.create({
          data: {
            nombre: tiendaNombre,
            direccion: 'Por definir',
            telefono: '000000000',
          },
        })
      }
    } else {
      tienda = await prisma.tienda.findFirst({
        where: { nombre: 'Tienda Central' },
      })

      if (!tienda) {
        tienda = await prisma.tienda.create({
          data: {
            nombre: 'Tienda Central',
            direccion: 'Av. Principal 123',
            telefono: '012345678',
          },
        })
      }
    }

    targetTiendaId = tienda.id
}
//FUNCION ANTERIOR
    //if (!targetTiendaId) {
    //  if (tiendaNombre) {
    //    //se modifco esto porque el where debe ser unico nombre no lo es se cambio de funcion upsert por findFirst 
    //    const t = await prisma.tienda.findFirst({
    //      where: { nombre: tiendaNombre },
    //      update: {},
    //      create: { nombre: tiendaNombre, direccion: 'Por definir', telefono: '000000000' },
    //    })
    //    targetTiendaId = t.id
    //  } else {
    //     //se modifco esto porque el where debe ser unico nombre no lo es se cambio de funcion upsert por findFirst 
    //    const t = await prisma.tienda.findFirst({
    //      where: { nombre: 'Tienda Central' },
    //      update: {},
    //      create: { nombre: 'Tienda Central', direccion: 'Av. Principal 123', telefono: '012345678' },
    //    })
    //    targetTiendaId = t.id
    //  }
    //}

    const usuario = await prisma.usuario.create({
      data: { nombre, email, hashPassword, rol: 'ADMIN' as Rol, tiendaId: targetTiendaId!, activo: true },
    })

    const token = jwt.sign(
      { userId: usuario.id, email: usuario.email, nombre: usuario.nombre, role: usuario.rol, tiendaId: usuario.tiendaId },
      JWT_SECRET,
      { expiresIn: '2h' }
    )

    const res = NextResponse.json({
      message: 'Admin creado correctamente',
      token,
      user: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
    }, { status: 201 })

    res.cookies.set('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 2,
    })

    return res
  } catch (e) {
    console.error('POST /api/auth/admin/register error', e)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
