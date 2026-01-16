import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { requireCustomer } from '@/lib/server/auth'

const prisma = new PrismaClient()

export async function GET(req: NextRequest) {
  try {
    const payload = requireCustomer(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const take = Math.min(parseInt(searchParams.get('take') || '10', 10), 50)
    const skip = Math.max(parseInt(searchParams.get('skip') || '0', 10), 0)
    const status = searchParams.get('status') as string | null

    const where: any = { clienteId: payload.userId }
    const allowed = new Set(['PENDIENTE', 'COMPLETADA', 'CANCELADA'])
    if (status && allowed.has(status)) where.estado = status

    const [rows, total] = await Promise.all([
      prisma.venta.findMany({
        where,
        select: {
          id: true,
          creadoEn: true,
          estado: true,
          montoTotal: true,
          esOnline: true,
          direccionEnvio: { select: { id: true, alias: true, direccion: true } },
          items: { select: { cantidad: true } },
        },
        orderBy: { creadoEn: 'desc' },
        skip,
        take,
      }),
      prisma.venta.count({ where }),
    ])

    const items = rows.map((r) => ({
      id: r.id,
      creadoEn: r.creadoEn,
      estado: r.estado,
      montoTotal: Number(r.montoTotal),
      esOnline: r.esOnline,
      direccion: r.direccionEnvio ? { id: r.direccionEnvio.id, alias: r.direccionEnvio.alias, direccion: r.direccionEnvio.direccion } : null,
      totalItems: r.items.reduce((acc, it) => acc + it.cantidad, 0),
    }))

    return NextResponse.json({ total, skip, take, items })
  } catch (e) {
    console.error('GET /api/account/orders error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
