import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { requireCustomer } from '@/lib/server/auth'

const prisma = new PrismaClient()

export async function GET(req: NextRequest) {
  try {
    const payload = requireCustomer(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const items = await prisma.direccionCliente.findMany({
      where: { clienteId: payload.userId },
      select: { id: true, alias: true, direccion: true, referencia: true },
      orderBy: { alias: 'asc' },
    })
    return NextResponse.json({ items })
  } catch (e) {
    console.error('GET /api/account/addresses error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = requireCustomer(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const body = await req.json().catch(() => ({}))
    const { alias, direccion, referencia } = body || {}
    if (!alias || !direccion) return NextResponse.json({ error: 'alias y direccion son requeridos' }, { status: 400 })

    const created = await prisma.direccionCliente.create({
      data: { alias, direccion, referencia: referencia || null, clienteId: payload.userId },
      select: { id: true },
    })
    return NextResponse.json({ id: created.id }, { status: 201 })
  } catch (e) {
    console.error('POST /api/account/addresses error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
