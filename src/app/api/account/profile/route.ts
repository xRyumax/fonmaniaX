import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { requireCustomer } from '@/lib/server/auth'

const prisma = new PrismaClient()

export async function GET(req: NextRequest) {
  try {
    const payload = requireCustomer(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const c = await prisma.cliente.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        nombre: true,
        email: true,
        dni: true,
        creadoEn: true,
        telefonos: { select: { id: true, numero: true, tipo: true } },
      },
    })
    if (!c) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

    return NextResponse.json(c)
  } catch (e) {
    console.error('GET /api/account/profile error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const payload = requireCustomer(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const body = await req.json().catch(() => ({}))
    const data: any = {}
    if (typeof body?.nombre === 'string') data.nombre = body.nombre
    if (typeof body?.email === 'string') data.email = body.email

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: 'Nada que actualizar' }, { status: 400 })
    }

    try {
      const upd = await prisma.cliente.update({ where: { id: payload.userId }, data, select: { id: true } })
      return NextResponse.json({ id: upd.id })
    } catch (e: any) {
      if (e?.code === 'P2002') {
        return NextResponse.json({ error: 'Email ya está en uso' }, { status: 409 })
      }
      throw e
    }
  } catch (e) {
    console.error('PATCH /api/account/profile error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
